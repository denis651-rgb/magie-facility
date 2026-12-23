export const cardImageWidths = [320, 480, 640, 960] as const;
export const galleryImageWidths = [480, 960, 1280] as const;
export const heroImageWidths = [640, 960, 1440, 1920] as const;

export function supportsMediaVariants(src: string): boolean {
  return /^\/(?:media\/(?:paginas|trabajos|categorias)\/\d+|es\/servicios\/imagen\/\d+)\?/.test(src);
}

export function mediaVariantURL(src: string, width: number): string {
  if (!supportsMediaVariants(src)) return src;
  return `${src}&width=${width}`;
}

export function mediaSrcSet(src: string, widths: readonly number[]): string {
  return widths.map((width) => `${mediaVariantURL(src, width)} ${width}w`).join(", ");
}
