import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";
import { storedHomeVideoPath } from "@/lib/home-video-storage";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const pageID = Number((await params).id);
  const query = new URL(request.url).searchParams;
  const videoID = Number(query.get("video"));
  const requestedLocale = query.get("locale");
  if (!Number.isSafeInteger(pageID) || pageID < 1 || !Number.isSafeInteger(videoID) || videoID < 1 || !locales.includes(requestedLocale as Locale)) {
    return new Response(null, { status: 404 });
  }

  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "pages",
    locale: requestedLocale as Locale,
    fallbackLocale: false,
    overrideAccess: true,
    draft: false,
    depth: 1,
    limit: 1,
    where: { and: [{ id: { equals: pageID } }, { pageDesign: { equals: "home" } }, { _status: { equals: "published" } }] },
  });
  const page = result.docs[0];
  const selectedVideo = page?.home?.[0]?.heroVideo;
  const selectedVideoID = typeof selectedVideo === "object" ? selectedVideo?.id : selectedVideo;
  if (!page || selectedVideoID !== videoID) return new Response(null, { status: 404 });

  const videos = await payload.find({
    collection: "home-videos",
    overrideAccess: true,
    depth: 0,
    limit: 1,
    where: { id: { equals: videoID } },
  });
  const video = videos.docs[0];
  const file = video?.filename ? storedHomeVideoPath(video.filename) : undefined;
  const mimeType = video?.mimeType;
  if (!file || (mimeType !== "video/mp4" && mimeType !== "video/webm")) return new Response(null, { status: 404 });

  try {
    const info = await stat(file);
    if (!info.isFile()) return new Response(null, { status: 404 });
    const { size } = info;
    const headers = new Headers({
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, no-cache",
      "Content-Type": mimeType,
      "X-Content-Type-Options": "nosniff",
    });
    const range = request.headers.get("range");
    let start = 0;
    let end = size - 1;
    let status = 200;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      if (!match[1]) {
        const suffix = Number(match[2]);
        start = Math.max(0, size - suffix);
      } else {
        start = Number(match[1]);
        if (match[2]) end = Math.min(size - 1, Number(match[2]));
      }
      if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      status = 206;
      headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    }
    headers.set("Content-Length", String(end - start + 1));
    if (request.method === "HEAD") return new Response(null, { status, headers });
    const stream = createReadStream(file, { start, end });
    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, { status, headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}

export const HEAD = GET;
