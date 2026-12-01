import type { ComponentProps } from "react";
import { cardImageWidths, heroImageWidths, mediaSrcSet } from "@/lib/responsive-media";

type Props = Omit<ComponentProps<"img">, "src" | "srcSet"> & {
  src?: string;
  variant?: "card" | "hero";
};

export default function PublicImage({ src, variant = "card", loading = "lazy", ...props }: Props) {
  if (!src) return null;
  const hero = variant === "hero";
  const separator = src.includes("?") ? "&" : "?";
  return (
    <img
      {...props}
      src={`${src}${separator}width=${hero ? 1440 : 640}`}
      srcSet={mediaSrcSet(src, hero ? heroImageWidths : cardImageWidths)}
      loading={loading}
    />
  );
}
