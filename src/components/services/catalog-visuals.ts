export type CatalogIconName =
  | "sparkles"
  | "leaf"
  | "shield-check"
  | "briefcase"
  | "house-cog"
  | "heart";

const icons: CatalogIconName[] = [
  "sparkles",
  "leaf",
  "shield-check",
  "briefcase",
  "house-cog",
  "heart",
];

export const CATALOG_TONES = 6;
export const CATALOG_SHAPES = 6;

export function catalogTone(index: number) {
  return ((index % CATALOG_TONES) + CATALOG_TONES) % CATALOG_TONES;
}

export function catalogShape(index: number) {
  return ((index % CATALOG_SHAPES) + CATALOG_SHAPES) % CATALOG_SHAPES;
}

export function catalogIcon(index: number): CatalogIconName {
  return icons[catalogTone(index)] ?? "sparkles";
}
