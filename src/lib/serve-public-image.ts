import { readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import type { Media } from "@/payload-types";
import type { Payload } from "payload";
import { readAmplifyImage, useAmplifyMedia } from "./amplify-media";
import { mediaFilePath } from "./media-storage";
import { cardImageWidths, galleryImageWidths, heroImageWidths } from "./responsive-media";

const allowedWidths = new Set<number>([...cardImageWidths, ...galleryImageWidths, ...heroImageWidths]);
const imageFormats = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const cacheLimit = 32 * 1024 * 1024;
const cache = new Map<string, Buffer>();
const inFlight = new Map<string, Promise<Buffer>>();
let cacheBytes = 0;

export function storedImagePath(media: Media | null | undefined): string | undefined {
  if (!media?.filename || !media.mimeType || !imageFormats.has(media.mimeType)) return;
  return mediaFilePath(media.filename);
}

export async function readPublicImage(payload: Payload, media: Media | null | undefined) {
  const file = storedImagePath(media);
  if (!file) return;
  return useAmplifyMedia ? readAmplifyImage(payload, media!.filename!) : readFile(file);
}

type VariantFormat = "avif" | "webp" | "jpeg" | "png";

function accepts(header: string, mime: string) {
  return header.split(",").some((entry) => {
    const [type, ...parameters] = entry.trim().split(";");
    const quality = parameters.find((parameter) => parameter.trim().startsWith("q="));
    return type === mime && (!quality || Number(quality.trim().slice(2)) > 0);
  });
}

function variantFormat(request: Request, mime: string): VariantFormat {
  const accept = request.headers.get("accept") || "";
  if (accepts(accept, "image/avif")) return "avif";
  if (accepts(accept, "image/webp")) return "webp";
  // Preserve transparency for legacy clients, including optimized WebP uploads.
  return mime === "image/jpeg" ? "jpeg" : "png";
}

async function cachedVariant(key: string, input: () => Promise<Buffer>, width: number, format: VariantFormat) {
  const previous = cache.get(key);
  if (previous) {
    cache.delete(key);
    cache.set(key, previous);
    return previous;
  }
  const running = inFlight.get(key);
  if (running) return running;
  const work = input().then((bytes) => resizeImage(bytes, width, format)).then((image) => {
    if (image.length <= cacheLimit) {
      while (cacheBytes + image.length > cacheLimit) {
        const oldest = cache.keys().next().value;
        if (oldest === undefined) break;
        cacheBytes -= cache.get(oldest)!.length;
        cache.delete(oldest);
      }
      cache.set(key, image);
      cacheBytes += image.length;
    }
    return image;
  }).finally(() => inFlight.delete(key));
  inFlight.set(key, work);
  return work;
}

export async function servePublicImage(payload: Payload, request: Request, media: Media | null | undefined) {
  const file = storedImagePath(media);
  if (!file || !media?.mimeType) return new Response(null, { status: 404 });
  const requestedWidth = new URL(request.url).searchParams.get("width");
  const width = requestedWidth === null ? null : Number(requestedWidth);
  if (width !== null && !allowedWidths.has(width)) return new Response(null, { status: 400 });

  const headers = new Headers({
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });

  try {
    if (width === null) {
      const original = await readPublicImage(payload, media);
      if (!original) return new Response(null, { status: 404 });
      headers.set("Content-Type", media.mimeType);
      return new Response(new Uint8Array(original), { headers });
    }
    const format = variantFormat(request, media.mimeType);
    const original = useAmplifyMedia ? await readPublicImage(payload, media) : undefined;
    if (useAmplifyMedia && !original) return new Response(null, { status: 404 });
    const version = original
      ? createHash("sha256").update(original).digest("hex")
      : await stat(file).then(({ size, mtimeMs, ctimeMs }) => `${size}-${mtimeMs}-${ctimeMs}`);
    const key = createHash("sha256").update(JSON.stringify([file, media.updatedAt, version, width, format, 2])).digest("hex");
    const etag = `"${key}"`;
    headers.set("ETag", etag);
    headers.set("Vary", "Accept");
    headers.set("Cache-Control", "private, no-cache");
    headers.set("Content-Type", `image/${format}`);
    // The caller checks the published relationship or administrator access before every response.
    if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
    const resized = await cachedVariant(key, () => original ? Promise.resolve(original) : readFile(file), width, format);
    return new Response(new Uint8Array(resized), { headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}

function resizeImage(input: Buffer, width: number, format: VariantFormat) {
  const image = sharp(input, { limitInputPixels: 64_000_000 }).autoOrient().resize({ width, withoutEnlargement: true });
  switch (format) {
    case "avif": return image.avif({ quality: 55, effort: 3 }).toBuffer();
    case "webp": return image.webp({ quality: 82 }).toBuffer();
    case "jpeg": return image.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    case "png": return image.png().toBuffer();
  }
}
