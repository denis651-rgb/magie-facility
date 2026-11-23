export type CatalogVisit = {
  category: number | null;
  y: number;
  width: number;
  service: string;
  token: string;
  savedAt: number;
};
const key = (path: string) => "magie:catalog:" + path;
export function saveCatalogVisit(
  path: string,
  category: number | null,
  service: string,
) {
  try {
    const savedAt = Date.now();
    sessionStorage.setItem(
      key(path),
      JSON.stringify({
        category,
        y: window.scrollY,
        width: window.innerWidth,
        service,
        token: String(savedAt),
        savedAt,
      } satisfies CatalogVisit),
    );
  } catch {
    /* Navigation still works if storage is unavailable. */
  }
}
export function readCatalogVisit(path: string): CatalogVisit | undefined {
  try {
    const value = JSON.parse(sessionStorage.getItem(key(path)) || "null");
    if (
      !value ||
      (value.category !== null && !Number.isSafeInteger(value.category)) ||
      !Number.isFinite(value.y) ||
      value.y < 0 ||
      !Number.isFinite(value.width) ||
      typeof value.service !== "string" ||
      typeof value.token !== "string" ||
      !Number.isFinite(value.savedAt) ||
      Date.now() - value.savedAt > 3600000 ||
      value.savedAt > Date.now()
    )
      return;
    return value;
  } catch {
    return;
  }
}
