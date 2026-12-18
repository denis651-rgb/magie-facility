import type { CSSProperties } from "react";

export type DesktopFraming = {
  focalX?: number | null;
  focalY?: number | null;
  desktopFocalX?: number | null;
  desktopFocalY?: number | null;
  desktopZoom?: number | null;
};

export function desktopFramingStyle(image: DesktopFraming | number | null | undefined): CSSProperties {
  if (!image || typeof image !== "object") return {};
  if (image.desktopFocalX == null && image.desktopFocalY == null && image.desktopZoom == null) return {};
  const position = `${image.desktopFocalX ?? image.focalX ?? 50}% ${image.desktopFocalY ?? image.focalY ?? 50}%`;
  return {
    "--magie-desktop-position": position,
    "--magie-desktop-zoom": (image.desktopZoom ?? 100) / 100,
  } as CSSProperties;
}
