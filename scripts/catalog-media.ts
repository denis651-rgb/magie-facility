import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Payload, PayloadRequest } from "payload";
import { defaultLocale, locales, type Locale } from "../src/i18n/config";
import { mediaFilePath } from "../src/lib/media-storage";
import type { Media } from "../src/payload-types";
import { asObject } from "./portable-content";

const directory = path.resolve("content-backups/catalog/media");
const filenamePattern = /^[a-f0-9]{64}\.(?:jpg|png|webp|avif)$/;
const hash = (buffer: Buffer) => createHash("sha256").update(buffer).digest("hex");

export type CatalogImage = {
  filename: string;
  alt: Partial<Record<Locale, string>>;
  credit?: string;
  focalX?: number;
  focalY?: number;
};

export function readCatalogImage(value: unknown): CatalogImage {
  const { filename, alt, credit, focalX, focalY } = asObject(value);
  if (typeof filename !== "string" || !filenamePattern.test(filename)) {
    throw new Error("Nombre de archivo multimedia de catálogo no válido.");
  }
  const translations = asObject(alt);
  return {
    filename,
    alt: Object.fromEntries(locales.flatMap((locale) => {
      const text = translations[locale];
      return typeof text === "string" && text.trim() ? [[locale, text]] : [];
    })),
    credit: typeof credit === "string" ? credit : undefined,
    focalX: typeof focalX === "number" && focalX >= 0 && focalX <= 100 ? focalX : undefined,
    focalY: typeof focalY === "number" && focalY >= 0 && focalY <= 100 ? focalY : undefined,
  };
}

export async function exportCatalogImage(media: Media): Promise<CatalogImage> {
  const source = media.filename && mediaFilePath(media.filename);
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif",
  };
  const extension = extensions[media.mimeType ?? ""];
  if (!source || !extension) throw new Error(`Archivo de imagen no válido: ${media.id}.`);
  const buffer = await readFile(source);
  const filename = `${hash(buffer)}.${extension}`;
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), buffer);
  return readCatalogImage({ ...media, filename });
}

export async function catalogMediaImporter(payload: Payload, req: PayloadRequest, images: CatalogImage[]) {
  const sources = new Map<string, CatalogImage>();
  for (const image of images) sources.set(image.filename, image);
  for (const filename of sources.keys()) {
    const buffer = await readFile(path.join(directory, filename));
    if (hash(buffer) !== filename.split(".")[0]) throw new Error(`Archivo de catálogo alterado: ${filename}.`);
  }

  const media = sources.size ? (await payload.find({ collection: "media", pagination: false, depth: 0, req })).docs : [];
  const available = new Set<number>();
  const byHash = new Map<string, number>();
  for (const asset of media) {
    const local = asset.filename && mediaFilePath(asset.filename);
    if (!local || !(await stat(local).catch(() => null))?.isFile()) continue;
    available.add(asset.id);
    if (!asset.mimeType?.startsWith("image/")) continue;
    byHash.set(hash(await readFile(local)), asset.id);
  }

  return {
    has: (id: number | null | undefined) => id != null && available.has(id),
    async import(image: CatalogImage) {
      const digest = image.filename.split(".")[0];
      const existing = byHash.get(digest);
      if (existing != null) return existing;
      const asset = await payload.create({
        collection: "media", locale: defaultLocale, req,
        filePath: path.join(directory, image.filename),
        data: {
          alt: image.alt[defaultLocale] ?? "Imagen de Servicios",
          credit: image.credit, focalX: image.focalX, focalY: image.focalY,
        },
      });
      for (const locale of locales) {
        const alt = image.alt[locale];
        if (locale === defaultLocale || !alt) continue;
        await payload.update({ collection: "media", id: asset.id, locale, req, data: { alt } });
      }
      byHash.set(digest, asset.id);
      available.add(asset.id);
      return asset.id;
    },
  };
}
