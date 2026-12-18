import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  commitTransaction,
  createLocalReq,
  getPayload,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from "payload";
import { defaultLocale, locales, type Locale } from "../src/i18n/config";
import { mediaFilePath } from "../src/lib/media-storage";
import config from "../src/payload.config";
import type { Media, Project } from "../src/payload-types";
import { asObject } from "./portable-content";

const [action, ...flags] = process.argv.slice(2);
if (!["export", "import"].includes(action) || flags.some((flag) => flag !== "--text-only")) {
  throw new Error("Usa projects:export o projects:import [--text-only].");
}
const textOnly = flags.includes("--text-only");
const file = path.resolve("content-backups/projects", textOnly ? "projects-text.json" : "projects.json");
const mediaDir = path.resolve("content-backups/projects/media");
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const query = { locale: "all", fallbackLocale: false, depth: 0 } as const;

type Translations<T> = Partial<Record<Locale, T>>;
type ProjectText = { slug: string; title: string; summary?: string | null };
type GalleryPhoto = { filename: string; alt: Translations<string> };
type Entry = {
  featured: boolean;
  services: string[];
  gallery: GalleryPhoto[];
  translations: Translations<ProjectText>;
};
type PortfolioExport = { version: 1; projects: Entry[] };

function slug(value: unknown): string {
  if (typeof value !== "string" || !validSlug.test(value)) {
    throw new Error("Identificador de trabajo no válido.");
  }
  return value;
}

function title(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Falta un título en el trabajo.");
  }
  return value;
}

function optionalText(value: unknown): string | null | undefined {
  return value === null || typeof value === "string" ? value : undefined;
}

function idOf(value: number | { id: number } | null | undefined) {
  return typeof value === "object" ? value?.id : value;
}

function localeFields(doc: object, locale: Locale) {
  return Object.fromEntries(
    Object.entries(doc).map(([field, values]) => [
      field,
      asObject(values)[locale],
    ]),
  );
}

function projectText(value: Record<string, unknown>): ProjectText {
  return {
    slug: slug(value.slug),
    title: title(value.title),
    summary: optionalText(value.summary),
  };
}

function primary(entry: Entry): string {
  const translation = entry.translations[defaultLocale];
  if (!translation) {
    throw new Error("Cada trabajo necesita un identificador en español.");
  }
  return translation.slug;
}

function safeFilename(name: unknown): string {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    path.basename(name) !== name
  ) {
    throw new Error("Nombre de archivo de imagen no válido.");
  }
  return name;
}

function validateExport(data: PortfolioExport): PortfolioExport {
  for (const locale of locales) {
    const keys = data.projects.flatMap(
      (entry) => entry.translations[locale]?.slug ?? [],
    );
    if (new Set(keys).size !== keys.length) {
      throw new Error(
        `Hay identificadores de trabajos duplicados en ${locale}.`,
      );
    }
  }
  for (const project of data.projects) primary(project);
  return data;
}

function readPortfolio(value: unknown): PortfolioExport {
  const input = asObject(value);
  if (input.version !== 1 || !Array.isArray(input.projects)) {
    throw new Error(`El archivo ${file} no tiene el formato esperado.`);
  }
  return validateExport({
    version: 1,
    projects: input.projects.map((raw) => {
      const data = asObject(raw);
      const translations = Object.fromEntries(
        locales.flatMap((locale) => {
          const fields = asObject(data.translations)[locale];
          return fields ? [[locale, projectText(asObject(fields))]] : [];
        }),
      ) as Translations<ProjectText>;
      const services = Array.isArray(data.services)
        ? data.services.map(slug)
        : [];
      const gallery = Array.isArray(data.gallery)
        ? data.gallery.map((photo) => {
            const item = asObject(photo);
            const filename = safeFilename(item.filename);
            const alt = Object.fromEntries(
              locales.flatMap((locale) => {
                const text = asObject(item.alt)[locale];
                return typeof text === "string" && text.trim()
                  ? [[locale, text]]
                  : [];
              }),
            ) as Translations<string>;
            return { filename, alt };
          })
        : [];
      return {
        featured: data.featured === true,
        services,
        gallery,
        translations,
      };
    }),
  });
}

async function exportProjects(payload: Payload) {
  const [projects, services, media] = await Promise.all([
    payload.find({
      ...query,
      collection: "projects",
      pagination: false,
      where: { _status: { equals: "published" } },
    }),
    payload.find({
      ...query,
      collection: "services",
      pagination: false,
      where: { _status: { equals: "published" } },
    }),
    textOnly ? Promise.resolve({ docs: [] as Media[] }) : payload.find({ ...query, collection: "media", pagination: false }),
  ]);

  const serviceSlugs = new Map(
    services.docs.map((doc) => [
      doc.id,
      optionalText(asObject(doc.slug)[defaultLocale]),
    ]),
  );
  const mediaMap = new Map(media.docs.map((doc) => [doc.id, doc]));
  if (!textOnly) await mkdir(mediaDir, { recursive: true });

  const entries: Entry[] = [];
  for (const doc of projects.docs) {
    const translations = Object.fromEntries(
      locales.flatMap((locale) => {
        const fields = localeFields(doc, locale);
        return fields.title && fields.slug
          ? [[locale, projectText(fields)]]
          : [];
      }),
    ) as Translations<ProjectText>;

    const linkedServices = (doc.services ?? []).flatMap((item) => {
      const id = idOf(item);
      const key = id != null ? serviceSlugs.get(id) : undefined;
      return typeof key === "string" && validSlug.test(key) ? [key] : [];
    });

    const gallery: GalleryPhoto[] = [];
    for (const item of textOnly ? [] : doc.gallery ?? []) {
      const id = idOf(item);
      const asset = id != null ? mediaMap.get(id) : undefined;
      if (!asset?.filename) continue;
      const filename = safeFilename(asset.filename);
      const alt = Object.fromEntries(
        locales.flatMap((locale) => {
          const text = asObject(asset.alt)[locale];
          return typeof text === "string" && text.trim()
            ? [[locale, text]]
            : [];
        }),
      ) as Translations<string>;
      const source = mediaFilePath(filename);
      if (source) {
        const exists = await stat(source).then(
          (info) => info.isFile(),
          () => false,
        );
        if (exists) await copyFile(source, path.join(mediaDir, filename));
      }
      gallery.push({ filename, alt });
    }

    entries.push({
      featured: doc.featured === true,
      services: linkedServices,
      gallery,
      translations,
    });
  }

  const data = validateExport({
    version: 1,
    projects: entries.sort((a, b) => primary(a).localeCompare(primary(b))),
  });
  await writeFile(file, JSON.stringify(data, null, 2) + "\n");
  console.log(
    `Exportado: ${file} (${data.projects.length} trabajos publicados${textOnly ? "; solo textos y relaciones de servicios, sin archivos" : ""}).`,
  );
}

function matchExisting(docs: Project[], source: Entry) {
  const matches = docs.filter(
    (doc) => asObject(doc.slug)[defaultLocale] === primary(source),
  );
  if (matches.length > 1) {
    throw new Error(
      `Hay más de un trabajo local con el identificador ${primary(source)}.`,
    );
  }
  const match = matches[0];
  for (const locale of locales) {
    const key = source.translations[locale]?.slug;
    if (
      key &&
      docs.some(
        (doc) => doc.id !== match?.id && asObject(doc.slug)[locale] === key,
      )
    ) {
      throw new Error(
        `El identificador ${key} (${locale}) ya pertenece a otro trabajo.`,
      );
    }
  }
  return match;
}

function changes<T extends object>(
  incoming: T,
  current: Record<string, unknown>,
): Partial<T> {
  return Object.fromEntries(
    Object.entries(incoming).filter(
      ([field, value]) =>
        value !== undefined && !isDeepStrictEqual(value, current[field]),
    ),
  ) as Partial<T>;
}

async function ensureGalleryIds(
  payload: Payload,
  photos: GalleryPhoto[],
  mediaByName: Map<string, Media>,
  req: PayloadRequest,
) {
  const ids: number[] = [];
  for (const photo of photos) {
    let asset = mediaByName.get(photo.filename);
    if (!asset) {
      const srcPath = path.join(mediaDir, photo.filename);
      const exists = await stat(srcPath).then(
        (info) => info.isFile(),
        () => false,
      );
      if (!exists) continue;
      asset = await payload.create({
        collection: "media",
        locale: defaultLocale,
        req,
        filePath: srcPath,
        data: { alt: photo.alt[defaultLocale] || photo.filename },
      });
      for (const locale of locales) {
        if (locale === defaultLocale || !photo.alt[locale]) continue;
        await payload.update({
          collection: "media",
          id: asset.id,
          locale,
          fallbackLocale: false,
          req,
          data: { alt: photo.alt[locale] },
        });
      }
      mediaByName.set(photo.filename, asset);
    }
    ids.push(asset.id);
  }
  return ids;
}

async function importProjects(payload: Payload, data: PortfolioExport) {
  const req = await createLocalReq({}, payload);
  await initTransaction(req);
  try {
    // A transaction owns one PostgreSQL client: run its reads sequentially.
    const [projects, services, media] = [
      await payload.find({
        ...query,
        collection: "projects",
        pagination: false,
        req,
      }),
      await payload.find({
        ...query,
        collection: "services",
        pagination: false,
        req,
        where: { _status: { equals: "published" } },
      }),
      await payload.find({
        ...query,
        collection: "media",
        pagination: false,
        req,
      }),
    ];

    const serviceIdsBySlug = new Map(
      services.docs.flatMap((doc) => {
        const key = asObject(doc.slug)[defaultLocale];
        return typeof key === "string" ? [[key, doc.id] as const] : [];
      }),
    );
    const mediaByName = new Map(
      media.docs.flatMap((doc) =>
        doc.filename ? [[doc.filename, doc] as const] : [],
      ),
    );

    let changed = 0;
    for (const entry of data.projects) {
      const current = matchExisting(projects.docs, entry);
      const latest = current
        ? ((
            await payload.findVersions({
              ...query,
              collection: "projects",
              limit: 1,
              req,
              where: {
                latest: { equals: true },
                parent: { equals: current.id },
              },
            })
          ).docs[0]?.version ?? current)
        : undefined;
      const draft = latest?._status === "draft";
      const base = entry.translations[defaultLocale]!;

      const existingGallery = (latest?.gallery ?? []).flatMap((item) => {
        const id = idOf(item);
        return typeof id === "number" ? [id] : [];
      });
      const gallery = existingGallery.length
        ? existingGallery
        : textOnly ? [] : await ensureGalleryIds(payload, entry.gallery, mediaByName, req);

      const resolvedServices = entry.services.flatMap((key) => {
        const id = serviceIdsBySlug.get(key);
        return typeof id === "number" ? [id] : [];
      });
      const existingServices = (latest?.services ?? []).flatMap((item) => {
        const id = idOf(item);
        return typeof id === "number" ? [id] : [];
      });
      const linkedServices = existingServices.length
        ? existingServices
        : resolvedServices;

      const settings = {
        featured: entry.featured,
        ...(gallery.length ? { gallery } : {}),
        ...(linkedServices.length ? { services: linkedServices } : {}),
      };

      const doc =
        current ??
        (await payload.create({
          collection: "projects",
          locale: defaultLocale,
          req,
          data: { ...base, ...settings, _status: "published" },
        }));
      if (!current) changed++;

      for (const locale of locales) {
        const text = entry.translations[locale];
        if (!text || (!current && locale === defaultLocale)) continue;
        const previous = latest ? localeFields(latest, locale) : {};
        const patch = {
          ...changes(text, previous),
          ...(locale === defaultLocale && latest
            ? changes(settings, {
                featured: latest.featured === true,
                ...(gallery.length ? { gallery: existingGallery } : {}),
                ...(linkedServices.length
                  ? { services: existingServices }
                  : {}),
              })
            : {}),
        };
        if (!Object.keys(patch).length) continue;
        await payload.update({
          collection: "projects",
          id: doc.id,
          locale,
          req,
          draft,
          fallbackLocale: false,
          data: patch,
        });
        changed++;
      }
    }

    await commitTransaction(req);
    console.log(
      `Trabajos importados: ${data.projects.length} fichas. ${changed ? "Se aplicaron cambios." : "Sin cambios."}`,
    );
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}

const payload = await getPayload({ config });
try {
  if (action === "export") await exportProjects(payload);
  else
    await importProjects(
      payload,
      readPortfolio(JSON.parse(await readFile(file, "utf8"))),
    );
} finally {
  await payload.destroy();
}
