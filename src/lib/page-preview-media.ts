import type { Media, Page } from "@/payload-types";
import type { Locale } from "@/i18n/config";

export type VersionPreviewPage = Page & { versionPreview?: true };

export function pageImageURL(page: VersionPreviewPage, image: Media | number, locale?: Locale) {
  if (page.versionPreview && typeof image === "object" && image.filename) {
    return `/api/media/file/${encodeURIComponent(image.filename)}`;
  }
  const id = typeof image === "object" ? image.id : image;
  return `/media/paginas/${page.id}?media=${id}${locale ? `&locale=${locale}` : ""}`;
}
