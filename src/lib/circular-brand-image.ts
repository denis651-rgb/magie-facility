import sharp from "sharp";
import { loginLogoFraming } from "./brand-media";
import type { Media } from "@/payload-types";

/** Render the same object-fit: contain and transform-origin geometry used by the live editor. */
export async function circularBrandImage(file: Buffer, media: Media, size: number) {
  const { x, y, zoom } = loginLogoFraming(media);
  const { autoOrient: { width, height } } = await sharp(file).metadata();
  const scale = Math.min(size / width, size / height) * zoom / 100;
  const renderedWidth = Math.max(1, Math.round(width * scale));
  const renderedHeight = Math.max(1, Math.round(height * scale));
  const left = Math.round((size - renderedWidth) * x / 100);
  const top = Math.round((size - renderedHeight) * y / 100);
  const cropLeft = Math.max(0, -left);
  const cropTop = Math.max(0, -top);
  const cropWidth = Math.min(renderedWidth - cropLeft, size - Math.max(left, 0));
  const cropHeight = Math.min(renderedHeight - cropTop, size - Math.max(top, 0));

  const resized = await sharp(file).autoOrient().resize(renderedWidth, renderedHeight, { fit: "fill" }).png().toBuffer();
  const clipped = await sharp(resized).extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight }).png().toBuffer();
  const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
  const square = await sharp({ create: { width: size, height: size, channels: 4, background: transparent } })
    .composite([{ input: clipped, left: Math.max(left, 0), top: Math.max(top, 0) }])
    .png().toBuffer();
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/></svg>`);
  return sharp(square).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}
