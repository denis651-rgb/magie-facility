import type { CSSProperties } from "react";

export type FramingPresentation = "desktop" | "mobile" | "category" | "circle" | "login";

export type DesktopFraming = {
  focalX?: number | null;
  focalY?: number | null;
} & Partial<Record<`${FramingPresentation}${"FocalX" | "FocalY" | "Zoom"}`, number | null>>;

export function mediaFraming(image: DesktopFraming | number | null | undefined, presentation: FramingPresentation) {
  if (!image || typeof image !== "object") return undefined;
  const x = image[`${presentation}FocalX`];
  const y = image[`${presentation}FocalY`];
  const zoom = image[`${presentation}Zoom`];
  if (x == null && y == null && zoom == null) return undefined;
  return { position: `${x ?? image.focalX ?? 50}% ${y ?? image.focalY ?? 50}%`, zoom: (zoom ?? 100) / 100 };
}

export function mediaFramingStyle(image: DesktopFraming | number | null | undefined, presentation: FramingPresentation): CSSProperties {
  const framing = mediaFraming(image, presentation);
  if (!framing) return {};
  return { objectPosition: framing.position, transformOrigin: framing.position, scale: framing.zoom };
}

export function desktopFramingStyle(image: DesktopFraming | number | null | undefined): CSSProperties {
  const desktop = mediaFraming(image, "desktop");
  const mobile = mediaFraming(image, "mobile");
  return {
    ...(desktop && { "--magie-desktop-position": desktop.position, "--magie-desktop-zoom": desktop.zoom }),
    ...(mobile && { "--magie-mobile-position": mobile.position, "--magie-mobile-zoom": mobile.zoom }),
  } as CSSProperties;
}
