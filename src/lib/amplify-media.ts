import { readFile } from "node:fs/promises";
import { sql } from "@payloadcms/db-postgres";
import { APIError, type CollectionBeforeChangeHook, type CollectionBeforeOperationHook, type Payload, type PayloadRequest, type UploadConfig } from "payload";
import { isActiveAdmin } from "../access/roles";
import type { Media } from "../payload-types";
import type { DatabaseConnection } from "./upload-lifecycle";

export const useAmplifyMedia = Boolean(process.env.AMPLIFY_BACKEND_BRANCH_ARN);
const imageMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function removeUnownedAmplifyImage(db: DatabaseConnection, filename: string) {
  await db.execute(sql`
    DELETE FROM magie_preview.images
    WHERE filename = ${filename}
      AND NOT EXISTS (SELECT 1 FROM media WHERE filename = ${filename})
  `);
}

export async function readAmplifyImage(payload: Payload, filename: string, req?: PayloadRequest) {
  const transactionID = await req?.transactionID;
  const transaction = transactionID ? payload.db.sessions?.[transactionID]?.db : undefined;
  if (transaction) {
    const { rows } = await (transaction as typeof payload.db.drizzle).execute<{ bytes: Buffer }>(
      sql`SELECT bytes FROM magie_preview.images WHERE filename = ${filename}`,
    );
    return rows[0]?.bytes;
  }
  const { rows } = await payload.db.pool.query<{ bytes: Buffer }>(
    "SELECT bytes FROM magie_preview.images WHERE filename = $1",
    [filename],
  );
  return rows[0]?.bytes;
}

export const serveAmplifyMedia: NonNullable<UploadConfig["handlers"]>[number] = async (req, { doc, params }) => {
  // Payload can grant access with a boolean without loading the upload document.
  const media = doc && "filename" in doc && "mimeType" in doc ? doc : (await req.payload.find({
    collection: "media",
    where: { filename: { equals: params.filename } },
    select: { filename: true, mimeType: true },
    limit: 1,
    depth: 0,
    req,
    overrideAccess: false,
  })).docs[0];
  if (media?.filename !== params.filename || typeof media.mimeType !== "string" || !imageMimeTypes.has(media.mimeType)) {
    return new Response(null, { status: 404 });
  }
  const bytes = await readAmplifyImage(req.payload, params.filename, req);
  if (!bytes) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": media.mimeType, "Cache-Control": "private, no-cache", "X-Content-Type-Options": "nosniff" },
  });
};

export const loadAmplifyImageForEdit: CollectionBeforeOperationHook<"media"> = async ({ args, operation, req }) => {
  if (operation !== "update" || req.file || !("id" in args) ||
      (typeof args.id !== "number" && typeof args.id !== "string") || !("data" in args) || !args.data ||
      (!isActiveAdmin(req.user) && !args.overrideAccess)) return args;

  const rawEdits = req.query?.uploadEdits;
  const edits = rawEdits && typeof rawEdits === "object" ? rawEdits as {
    crop?: unknown; widthInPixels?: unknown; heightInPixels?: unknown; focalPoint?: { x?: unknown; y?: unknown };
  } : undefined;
  const changesPixels = Boolean(edits?.crop || edits?.widthInPixels || edits?.heightInPixels);
  const focalX = edits?.focalPoint?.x ?? args.data.focalX;
  const focalY = edits?.focalPoint?.y ?? args.data.focalY;
  if (!changesPixels && focalX == null && focalY == null) return args;

  const image = await req.payload.findByID({
    collection: "media",
    id: args.id,
    depth: 0,
    select: { filename: true, mimeType: true, focalX: true, focalY: true },
    req,
    overrideAccess: args.overrideAccess,
  });
  if (!changesPixels && (focalX ?? image.focalX) === image.focalX &&
      (focalY ?? image.focalY) === image.focalY) return args;
  if (!image.filename || !image.mimeType || !imageMimeTypes.has(image.mimeType)) return args;

  const bytes = await readAmplifyImage(req.payload, image.filename, req);
  if (!bytes) throw new APIError("No se encontró el archivo original. Selecciona una imagen para reemplazarlo.", 422);
  req.file = { data: bytes, name: image.filename, mimetype: image.mimeType, size: bytes.length };
  return args;
};

export const storeAmplifyImage: CollectionBeforeChangeHook<Media> = async ({ data, req }) => {
  if (!req.file || typeof data.filename !== "string") return data;
  const bytes = req.file.data.length ? req.file.data : req.file.tempFilePath
    ? await readFile(req.file.tempFilePath)
    : null;
  if (!bytes?.length) throw new APIError("No se pudo leer la imagen seleccionada.", 422);

  const { db } = req.payload;
  const transactionID = await req.transactionID;
  const connection = ((transactionID && db.sessions?.[transactionID]?.db) || db.drizzle) as typeof db.drizzle;
  await connection.execute(sql`
    INSERT INTO magie_preview.images (filename, bytes)
    VALUES (${data.filename}, ${bytes})
    ON CONFLICT (filename) DO UPDATE SET bytes = EXCLUDED.bytes
  `);
  return data;
};
