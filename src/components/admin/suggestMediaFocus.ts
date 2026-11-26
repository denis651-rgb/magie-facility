"use server";

import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";

import { isActiveAdmin } from "@/access/roles";
import { inferImageFocus } from "@/hooks/automaticImageFocus";

export async function suggestMediaFocus(formData: FormData) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!isActiveAdmin(user)) throw new Error("No autorizado");

  const image = formData.get("image");
  if (!(image instanceof File) || image.type !== "image/jpeg" || image.size > 250_000) {
    throw new Error("Muestra de imagen no válida");
  }

  return inferImageFocus(Buffer.from(await image.arrayBuffer()));
}
