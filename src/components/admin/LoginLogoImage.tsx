import type { CSSProperties } from "react";
import styles from "./login-logo-image.module.css";

export type LoginLogoFraming = {
  x: number;
  y: number;
  zoom: number;
};

export default function LoginLogoImage({ src, alt, framing }: { src: string; alt: string; framing: LoginLogoFraming }) {
  const position = `${framing.x}% ${framing.y}%`;
  return (
    <span className={styles.crop}>
      <img
        className={styles.logo}
        src={src}
        alt={alt}
        draggable={false}
        style={{ objectPosition: position, transformOrigin: position, scale: framing.zoom / 100 } as CSSProperties}
      />
    </span>
  );
}
