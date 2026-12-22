import { readdir, stat, statfs } from "node:fs/promises";
import path from "node:path";
import type { PayloadRequest } from "payload";
import { administratorOnly } from "../access/roles";
import { useAmplifyMedia } from "./amplify-media";
import { imageFingerprint, readStoredImage } from "./image-optimization";
import { mediaStoragePath } from "./media-storage";

type ImageRow = { id: number; filename: string; filesize: number; kept: boolean; areas: string[] };

async function diskUsage(folder: string) {
  const visited = new Set<string>();
  let bytes = 0;
  async function walk(directory: string) {
    const entries = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    for (const entry of entries) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) await walk(file);
      else if (entry.isFile()) {
        const info = await stat(file, { bigint: true }).catch((error: NodeJS.ErrnoException) => {
          if (error.code === "ENOENT") return undefined;
          throw error;
        });
        if (!info) continue;
        const key = info.ino === 0n ? file : `${info.dev}:${info.ino}`;
        if (!visited.has(key)) { visited.add(key); bytes += Number(info.size); }
      }
    }
  }
  await walk(folder);
  return bytes;
}

export async function mediaStorageReport(req: PayloadRequest) {
  if (!administratorOnly({ req })) return Response.json({ error: "Acceso restringido." }, { status: 403 });
  const { rows } = await req.payload.db.pool.query<ImageRow>(`
    SELECT m.id, m.filename, COALESCE(m.filesize, 0)::int AS filesize,
      m.keep_in_library IS DISTINCT FROM FALSE AS kept,
      ARRAY(SELECT DISTINCT r.area FROM magie_upload_references r
        WHERE r.collection = 'media' AND r.asset_id = m.id::text ORDER BY r.area) AS areas
    FROM media m WHERE m.filename IS NOT NULL ORDER BY m.id
  `);
  const bySize = new Map<number, ImageRow[]>();
  for (const row of rows) {
    const group = bySize.get(row.filesize) ?? [];
    group.push(row);
    bySize.set(row.filesize, group);
  }
  const duplicates: ImageRow[][] = [];
  for (const candidates of bySize.values()) {
    if (candidates.length < 2) continue;
    const byHash = new Map<string, ImageRow[]>();
    for (const image of candidates) {
      const bytes = await readStoredImage(req, image.filename);
      if (!bytes) continue;
      const hash = imageFingerprint(bytes);
      const group = byHash.get(hash) ?? [];
      group.push(image);
      byHash.set(hash, group);
    }
    duplicates.push(...[...byHash.values()].filter(group => group.length > 1));
  }
  const unused = rows.filter(image => !image.areas.length);
  const imageBytes = rows.reduce((sum, image) => sum + image.filesize, 0);
  const recoverableBytes = unused.reduce((sum, image) => sum + image.filesize, 0);
  let disk = null;
  let mediaBytes = imageBytes;
  if (!useAmplifyMedia) {
    const folder = mediaStoragePath;
    const fs = await statfs(folder).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return statfs(path.dirname(folder));
      throw error;
    });
    disk = { total: fs.blocks * fs.bsize, free: fs.bavail * fs.bsize };
    mediaBytes = await diskUsage(folder);
  }
  return Response.json({ disk, mediaBytes, imageBytes, count: rows.length, unused, recoverableBytes, duplicates, cleanupEnabled: !useAmplifyMedia && process.env.MAGIE_MEDIA_AUTOCLEANUP !== "off" }, { headers: { "Cache-Control": "no-store" } });
}
