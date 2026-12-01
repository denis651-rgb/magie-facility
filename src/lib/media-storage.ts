import path from "node:path";

export const mediaStoragePath = path.resolve(process.env.MEDIA_STORAGE_PATH?.trim() || "media");

export function mediaFilePath(filename: string): string | undefined {
  const file = path.resolve(mediaStoragePath, filename);
  return path.dirname(file) === mediaStoragePath ? file : undefined;
}
