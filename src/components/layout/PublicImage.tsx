import type { ComponentProps } from "react";
import { cardImageWidths, heroImageWidths, mediaSrcSet } from "@/lib/responsive-media";
import { desktopFramingStyle, type DesktopFraming } from "@/lib/desktop-framing";

type Props = Omit<ComponentProps<"img">, "src" | "srcSet"> & {
  src?: string;
  variant?: "card" | "hero";
  desktopFraming?: DesktopFraming | number | null;
};

export default function PublicImage({ src, variant = "card", loading = "lazy", desktopFraming, ...props }: Props) {
  if (!src) return null;
  const hero = variant === "hero";
  const separator = src.includes("?") ? "&" : "?";
  return (
    <img
      {...props}
      style={{ ...props.style, ...desktopFramingStyle(desktopFraming) }}
      src={`${src}${separator}width=${hero ? 1440 : 640}`}
      srcSet={mediaSrcSet(src, hero ? heroImageWidths : cardImageWidths)}
      loading={loading}
    />
  );
}
