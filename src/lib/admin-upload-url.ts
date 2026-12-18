export function localUploadURL(value: unknown, collection: "media" | "home-videos", api = "/api") {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value, "https://payload.invalid");
    const prefix = `${api}/${collection}/file/`;
    if (parsed.pathname.startsWith(prefix)) return parsed.pathname + parsed.search;
    return value;
  } catch {
    return "";
  }
}

export function uploadPreviewSources(
  file: { filename?: unknown; url?: unknown; thumbnailURL?: unknown },
  collection: "media" | "home-videos",
) {
  const original = typeof file.filename === "string" && file.filename.trim()
    ? `/api/${collection}/file/${encodeURIComponent(file.filename)}`
    : "";
  return [...new Set([
    localUploadURL(file.thumbnailURL, collection),
    original,
    localUploadURL(file.url, collection),
  ].filter(Boolean))];
}
