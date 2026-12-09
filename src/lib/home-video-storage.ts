import path from "node:path";
import { mediaStoragePath } from "./media-storage";

export const homeVideoStoragePath = path.resolve(mediaStoragePath, "home-videos");

export function storedHomeVideoPath(filename: string): string | undefined {
  const file = path.resolve(homeVideoStoragePath, filename);
  return path.dirname(file) === homeVideoStoragePath ? file : undefined;
}
