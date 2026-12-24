import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { APIError, type CollectionBeforeOperationHook, type PayloadRequest } from "payload";
import { mediaFilePath } from "./media-storage";
import { readAmplifyImage, useAmplifyMedia } from "./amplify-media";

export const imageUploadLimit = 10 * 1024 * 1024;
export const imageFingerprint = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

export async function readStoredImage(req: PayloadRequest, filename: string) {
  if (useAmplifyMedia) return readAmplifyImage(req.payload, filename, req);
  const file = mediaFilePath(filename);
  if (!file) return undefined;
  return readFile(file).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });
}

export async function optimizeImage(bytes: Buffer) {
  if (!bytes.length || bytes.length > imageUploadLimit) throw new APIError("La imagen debe pesar como máximo 10 MB.", 400, null, true);
  try {
    const source = sharp(bytes, { limitInputPixels: 40_000_000 });
    const metadata = await source.metadata();
    if (!metadata.format || !["jpeg", "png", "webp", "avif", "heif"].includes(metadata.format) || (metadata.pages ?? 1) > 1) {
      throw new Error("Formato no compatible");
    }
    return await source.autoOrient().resize({ width: 1920, height: 1080, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80, effort: 4 }).toBuffer();
  } catch {
    throw new APIError("La imagen no es válida o supera la resolución admitida. Usa JPG, PNG, WebP o AVIF.", 400, null, true);
  }
}

export const optimizeNewImage: CollectionBeforeOperationHook<"media"> = async ({ args, operation, req }) => {
  if ((operation !== "create" && operation !== "update") || !req.file) return args;
  const file = req.file;
  if (file.size > imageUploadLimit) throw new APIError("La imagen debe pesar como máximo 10 MB.", 400, null, true);
  const original = file.data.length ? file.data : file.tempFilePath ? await readFile(file.tempFilePath) : Buffer.alloc(0);
  const optimized = await optimizeImage(original);
  const edits = req.query?.uploadEdits;
  if (edits && typeof edits === "object" && "crop" in edits && edits.crop && typeof edits.crop === "object") {
    const source = await sharp(original).metadata();
    const target = await sharp(optimized).metadata();
    const rotated = [5, 6, 7, 8].includes(source.orientation ?? 1);
    const width = rotated ? source.height : source.width;
    const height = rotated ? source.width : source.height;
    if (width && height && target.width && target.height) {
      const crop = edits.crop as { x?: number; y?: number };
      const requestedWidth = Number("widthInPixels" in edits ? edits.widthInPixels : 0);
      const requestedHeight = Number("heightInPixels" in edits ? edits.heightInPixels : 0);
      if (requestedWidth > 0 && requestedHeight > 0 && Number.isFinite(requestedWidth) && Number.isFinite(requestedHeight)) {
        Object.assign(edits, {
          widthInPixels: Math.max(1, Math.min(target.width - Math.floor((crop.x ?? 0) / 100 * target.width), Math.round(requestedWidth * target.width / width))),
          heightInPixels: Math.max(1, Math.min(target.height - Math.floor((crop.y ?? 0) / 100 * target.height), Math.round(requestedHeight * target.height / height))),
        });
      }
    }
  }
  const fingerprints = new Set([imageFingerprint(original), imageFingerprint(optimized)]);
  const { docs } = await req.payload.find({
    collection: "media", depth: 0, pagination: false, overrideAccess: true, req,
    where: { filesize: { in: [...new Set([original.length, optimized.length])] } },
    select: { filename: true, alt: true },
  });
  for (const doc of docs) {
    if (!doc.filename || (operation === "update" && "id" in args && String(args.id) === String(doc.id))) continue;
    const bytes = await readStoredImage(req, doc.filename);
    if (bytes && fingerprints.has(imageFingerprint(bytes))) {
      throw new APIError(`Esta imagen ya existe en Fotos y archivos: ${doc.alt || doc.filename} (ID ${doc.id}). Elige el archivo existente.`, 409, null, true);
    }
  }
  req.file = { data: optimized, name: `${path.parse(file.name).name}.webp`, mimetype: "image/webp", size: optimized.length };
  return args;
};
