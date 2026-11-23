import sharp from "sharp";
import type { CollectionBeforeOperationHook } from "payload";
import { isActiveAdmin } from "../access/roles";

// Analyse a small working copy. The original photograph is never cropped here.
export async function inferImageFocus(buffer: Buffer) {
  const sample = await sharp(buffer)
    .rotate()
    .resize({
      width: 768,
      height: 768,
      fit: "inside",
      withoutEnlargement: true,
    })
    .toBuffer({ resolveWithObject: true });
  const { info } = await sharp(sample.data)
    .resize(160, 160, { fit: "cover", position: sharp.strategy.attention })
    .toBuffer({ resolveWithObject: true });
  const scale = Math.max(160 / sample.info.width, 160 / sample.info.height);
  const width = Math.round(sample.info.width * scale),
    height = Math.round(sample.info.height * scale);
  const percent = (offset: number | undefined, size: number) =>
    Math.max(
      0,
      Math.min(
        100,
        Math.round(((Math.max(0, -(offset ?? 0)) + 80) / size) * 10000) / 100,
      ),
    );
  return {
    focalX: percent(info.cropOffsetLeft, width),
    focalY: percent(info.cropOffsetTop, height),
  };
}
export const automaticImageFocus: CollectionBeforeOperationHook<
  "media"
> = async ({ args, operation, req }) => {
  if (
    operation !== "create" ||
    !isActiveAdmin(req.user) ||
    !req.file?.data ||
    !("data" in args)
  )
    return args;
  const data = args.data;
  // A point explicitly supplied by the editor always takes priority, including 0%.
  if (data?.focalX != null || data?.focalY != null) return args;
  try {
    return {
      ...args,
      data: { ...data, ...(await inferImageFocus(req.file.data)) },
    };
  } catch {
    req.payload.logger.warn(
      "No se pudo calcular el enfoque automático. Se usará el encuadre central.",
    );
    return args;
  }
};
