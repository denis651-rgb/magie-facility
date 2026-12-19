import { readFile, stat } from "node:fs/promises";
import sharp from "sharp";
import type { Media } from "@/payload-types";
import type { Payload } from "payload";
import { readAmplifyImage, useAmplifyMedia } from "./amplify-media";
import { mediaFilePath } from "./media-storage";
import { cardImageWidths, heroImageWidths } from "./responsive-media";

const allowedWidths = new Set<number>([...cardImageWidths, ...heroImageWidths]);
const imageFormats = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export function storedImagePath(media: Media | null | undefined): string | undefined {
  if (!media?.filename || !media.mimeType || !imageFormats.has(media.mimeType)) return;
  return mediaFilePath(media.filename);
}

export async function readPublicImage(payload: Payload, media: Media | null | undefined) {
  const file = storedImagePath(media);
  if (!file) return;
  return useAmplifyMedia ? readAmplifyImage(payload, media!.filename!) : readFile(file);
}

export async function servePublicImage(payload: Payload, request: Request, media: Media | null | undefined) {
  const file = storedImagePath(media);
  if (!file) return new Response(null, { status: 404 });
  const requestedWidth = new URL(request.url).searchParams.get("width");
  const width = requestedWidth === null ? null : Number(requestedWidth);
  if (width !== null && !allowedWidths.has(width)) {
    return new Response(null, { status: 400 });
  }

  const headers = new Headers({
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });

  try {
    if (useAmplifyMedia) {
      const original = await readPublicImage(payload, media);
      if (!original) return new Response(null, { status: 404 });
      const image = width === null ? original : await resizeImage(original, width);
      headers.set("Content-Type", width === null ? media!.mimeType! : "image/webp");
      return new Response(new Uint8Array(image), { headers });
    }
    if (width !== null) {
      const { size, mtimeMs } = await stat(file);
      const etag = `W/"webp1-${width}-${size}-${mtimeMs}"`;
      headers.set("ETag", etag);
      // Recheck the published relationship on every request before reusing a variant.
      headers.set("Cache-Control", "private, no-cache");
      if (request.headers.get("if-none-match") === etag) {
        return new Response(null, { status: 304, headers });
      }
      // Passing a path to Sharp can keep the upload open in libvips on Windows.
      const resized = await resizeImage(await readFile(file), width);
      headers.set("Content-Type", "image/webp");
      return new Response(new Uint8Array(resized), { headers });
    }

    headers.set("Content-Type", media!.mimeType!);
    return new Response(await readFile(file), { headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}

function resizeImage(input: Buffer, width: number) {
  return sharp(input, { limitInputPixels: 64_000_000 })
    .autoOrient()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}
