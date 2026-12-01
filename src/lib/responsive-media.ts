export const cardImageWidths = [320, 640, 960] as const;
export const heroImageWidths = [640, 960, 1440, 1920] as const;

export function mediaSrcSet(src: string, widths: readonly number[]): string {
  const separator = src.includes("?") ? "&" : "?";
  return widths.map((width) => `${src}${separator}width=${width} ${width}w`).join(", ");
}
