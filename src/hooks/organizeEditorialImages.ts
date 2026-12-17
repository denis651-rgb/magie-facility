import { randomUUID } from "node:crypto";
import { link, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalConfig, PayloadRequest } from "payload";

import { locales } from "../i18n/config";
import { useAmplifyMedia } from "../lib/amplify-media";
import { storedHomeVideoPath } from "../lib/home-video-storage";
import { mediaFilePath, mediaStoragePath } from "../lib/media-storage";
import type { HomeVideo, Media, Page, Project, Service, ServiceCategory } from "../payload-types";

type Asset = number | { id: number } | null | undefined;
type Placement = { images: Asset[]; videos: Asset[] };
type EditorialRecord = Service | Project | ServiceCategory;
type PageDesign = NonNullable<Page["pageDesign"]>;

const managedRoots = [
  "inicio", "servicios", "nuestra-empresa", "trabajos", "por-que-elegirnos", "contacto", "marca",
];

function editorialFolder(collection: string, id: number) {
  if (collection === "services") return `servicios/fichas/${id}`;
  if (collection === "service-categories") return `servicios/categorias/${id}`;
  return `trabajos/${id}/galeria`;
}

async function existingFile(file: string) {
  return stat(file).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });
}

async function directoryEntries(folder: string) {
  return readdir(folder, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
}

function safeFilename(filename: string) {
  return !!filename && !/[\\/]/.test(filename) && filename !== "." && filename !== "..";
}

async function linkFile(source: string, destination: string) {
  const original = await existingFile(source);
  if (!original?.isFile()) return false;

  const current = await existingFile(destination);
  if (current && current.dev === original.dev && current.ino === original.ino) return true;

  const temporary = path.join(path.dirname(destination), `.link-${randomUUID()}`);
  await link(source, temporary);
  try {
    await rename(temporary, destination);
  } finally {
    await rm(temporary, { force: true });
  }
  return true;
}

async function assignedFiles(req: PayloadRequest, collection: "media" | "home-videos", assets: Asset[]) {
  const ids = [...new Set(assets.flatMap((asset) => {
    const id = typeof asset === "object" ? asset?.id : asset;
    return typeof id === "number" ? [id] : [];
  }))];
  if (!ids.length) return [];

  const { docs } = await req.payload.find({
    collection, where: { id: { in: ids } }, depth: 0, pagination: false, overrideAccess: true, req,
  });
  return docs.flatMap(({ filename }) => {
    if (!filename || !safeFilename(filename)) return [];
    const source = collection === "media" ? mediaFilePath(filename) : storedHomeVideoPath(filename);
    return source ? [{ filename, source }] : [];
  });
}

async function syncFolder(req: PayloadRequest, relative: string, images: Asset[], videos: Asset[] = []) {
  const folder = path.join(mediaStoragePath, relative);
  const assigned = [
    ...await assignedFiles(req, "media", images),
    ...await assignedFiles(req, "home-videos", videos),
  ];
  const files = new Set<string>();
  if (assigned.length) {
    await mkdir(folder, { recursive: true });
    for (const { filename, source } of assigned) {
      if (await linkFile(source, path.join(folder, filename))) files.add(filename);
    }
  }

  for (const entry of await directoryEntries(folder)) {
    if (entry.isFile() && !entry.name.startsWith(".link-") && !files.has(entry.name)) {
      await rm(path.join(folder, entry.name), { force: true });
    }
  }
}

async function clearOldLocation(req: PayloadRequest, collection: string, id: number) {
  if (collection === "services") {
    await syncFolder(req, `servicios/${id}`, []);
  } else if (collection === "projects") {
    // Remove the old direct links without touching the new galeria directory.
    await syncFolder(req, `trabajos/${id}`, []);
  }
}

export const organizeEditorialImages: CollectionAfterChangeHook<EditorialRecord> = async ({ collection, doc, req }) => {
  if (useAmplifyMedia) return doc;
  const images = [
    ...("gallery" in doc ? doc.gallery ?? [] : []),
    ...("coverImage" in doc ? [doc.coverImage] : []),
    ...("image" in doc ? [doc.image] : []),
  ];
  await syncFolder(req, editorialFolder(collection.slug, doc.id), images);
  await clearOldLocation(req, collection.slug, doc.id);
  return doc;
};

export const removeEditorialImageFolder: CollectionAfterDeleteHook<EditorialRecord> = async ({ collection, doc, req }) => {
  if (!useAmplifyMedia) {
    await syncFolder(req, editorialFolder(collection.slug, doc.id), []);
    await clearOldLocation(req, collection.slug, doc.id);
  }
  return doc;
};

function pagePlacements(design: PageDesign, pages: Page[]) {
  const folders = new Map<string, Placement>();
  const add = (folder: string, images: Asset[], videos: Asset[] = []) => {
    const current = folders.get(folder) ?? { images: [], videos: [] };
    current.images.push(...images);
    current.videos.push(...videos);
    folders.set(folder, current);
  };
  const banners: Partial<Record<PageDesign, string>> = {
    home: "inicio/portada",
    services: "servicios/portada",
    about: "nuestra-empresa/portada",
    "why-choose-us": "por-que-elegirnos/banner",
    contact: "contacto",
    projects: "trabajos/portada",
  };
  const banner = banners[design];
  if (banner) add(banner, []);
  if (design === "services") add("servicios/presentacion", []);
  if (design === "about") add("nuestra-empresa/presentacion", []);

  for (const page of pages) {
    if (banner) add(banner, [page.heroImage]);
    if (design === "services") add("servicios/presentacion", [page.servicesContent?.presentationImage]);
    if (design === "about") add("nuestra-empresa/presentacion", [page.about?.firstImage, page.about?.secondImage]);
    if (design !== "home") continue;

    for (const home of page.home ?? []) {
      add("inicio/portada", [], [home.heroVideo]);
      for (const item of home.compareItems ?? []) {
        if (item.id && /^[a-z0-9_-]+$/i.test(item.id)) {
          add(`inicio/comparativas/${item.id}`, [item.beforeImage, item.afterImage]);
        }
      }
    }
  }
  return folders;
}

async function syncPageDesign(req: PayloadRequest, design: PageDesign | null | undefined) {
  if (useAmplifyMedia || !design || design === "standard") return;
  const pages: Page[] = [];
  // Comparisons and homepage videos can be different in each language.
  for (const locale of design === "home" ? locales : [locales[0]]) {
    const { docs } = await req.payload.find({
      collection: "pages", where: { pageDesign: { equals: design } }, locale,
      fallbackLocale: false, draft: true, depth: 0, pagination: false, overrideAccess: true, req,
    });
    pages.push(...docs.filter((page) => page.pageDesign === design));
  }

  const folders = pagePlacements(design, pages);
  for (const [folder, { images, videos }] of folders) await syncFolder(req, folder, images, videos);
  if (design === "home") {
    const comparisons = await directoryEntries(path.join(mediaStoragePath, "inicio/comparativas"));
    for (const entry of comparisons) {
      const folder = `inicio/comparativas/${entry.name}`;
      if (entry.isDirectory() && !folders.has(folder)) await syncFolder(req, folder, []);
    }
  }
}

export const organizePageMedia: CollectionAfterChangeHook<Page> = async ({ doc, previousDoc, req }) => {
  await syncPageDesign(req, doc.pageDesign);
  if (previousDoc?.pageDesign !== doc.pageDesign) await syncPageDesign(req, previousDoc?.pageDesign);
  return doc;
};

export const removePageMedia: CollectionAfterDeleteHook<Page> = async ({ doc, req }) => {
  await syncPageDesign(req, doc.pageDesign);
  return doc;
};

export const organizeBrandMedia: NonNullable<NonNullable<GlobalConfig["hooks"]>["afterChange"]>[number] = async ({
  doc, global, req,
}) => {
  if (!useAmplifyMedia) {
    const company = global.slug === "company-settings";
    await syncFolder(req, company ? "marca/logotipo" : "marca/favicon", [company ? doc.logo : doc.favicon]);
  }
  return doc;
};

async function refreshLinks(folder: string, oldName: string, newName: string, source: string) {
  const entries = await directoryEntries(folder);
  const previous = path.join(folder, oldName);
  if (entries.some((entry) => entry.isFile() && entry.name === oldName)) {
    const destination = path.join(folder, newName);
    if (await linkFile(source, destination) && destination !== previous) {
      await rm(previous, { force: true });
    }
  }
  for (const entry of entries) {
    if (entry.isDirectory()) await refreshLinks(path.join(folder, entry.name), oldName, newName, source);
  }
}

export const refreshOrganizedImage: CollectionAfterChangeHook<Media | HomeVideo> = async ({
  collection, doc, previousDoc, req,
}) => {
  const oldName = previousDoc?.filename;
  const newName = doc.filename;
  if (useAmplifyMedia || !req.file || !oldName || !newName || !safeFilename(oldName) || !safeFilename(newName)) {
    return doc;
  }
  const video = collection.slug === "home-videos";
  const source = video ? storedHomeVideoPath(newName) : mediaFilePath(newName);
  if (source) {
    for (const root of video ? ["inicio/portada"] : managedRoots) {
      await refreshLinks(path.join(mediaStoragePath, root), oldName, newName, source);
    }
  }
  return doc;
};
