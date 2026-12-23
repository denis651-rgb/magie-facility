import type { ComponentProps } from "react";
import { cardImageWidths, galleryImageWidths, heroImageWidths, mediaSrcSet, mediaVariantURL, supportsMediaVariants } from "@/lib/responsive-media";
import { desktopFramingStyle, type DesktopFraming } from "@/lib/desktop-framing";

type Props = Omit<ComponentProps<"img">, "src" | "srcSet"> & {
  src?: string;
  variant?: "thumbnail" | "card" | "gallery" | "hero";
  desktopFraming?: DesktopFraming | number | null;
};

export default function PublicImage({ src, variant = "card", loading, sizes, fetchPriority, desktopFraming, ...props }: Props) {
  if (!src) return null;
  const hero = variant === "hero";
  const thumbnail = variant === "thumbnail";
  const widths = hero ? heroImageWidths : variant === "gallery" ? galleryImageWidths : cardImageWidths;
  const responsive = supportsMediaVariants(src);
  return (
    <img
      {...props}
      style={{ ...props.style, ...desktopFramingStyle(desktopFraming) }}
      src={mediaVariantURL(src, hero ? 1440 : variant === "gallery" ? 960 : thumbnail ? 320 : 640)}
      srcSet={responsive && !thumbnail ? mediaSrcSet(src, widths) : undefined}
      sizes={responsive && !thumbnail ? sizes ?? (hero ? "100vw" : "(max-width: 640px) 90vw, 45vw") : undefined}
      loading={loading ?? (hero ? "eager" : "lazy")}
      fetchPriority={fetchPriority ?? (hero ? "high" : undefined)}
    />
  );
}
