import type { CollectionConfig } from "payload";

import { administratorOnly, adminWrites } from "../access/roles";
import { automaticImageFocus } from "../hooks/automaticImageFocus";
import { preventLinkedMediaDeletion } from "../hooks/preventLinkedMediaDeletion";
import { mediaStoragePath } from "../lib/media-storage";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Archivo multimedia", plural: "Archivos multimedia" },
  access: { ...adminWrites, read: administratorOnly },
  hooks: {
    beforeOperation: [automaticImageFocus],
    beforeDelete: [preventLinkedMediaDeletion],
    afterRead: [
      ({ doc, req }) => {
        const { serverURL, routes, csrf } = req.payload.config;
        const localFiles = `${routes.api}/media/file/`;
        const requestHost = req.headers.get("host");
        const localOrigin = process.env.NODE_ENV === "development" && requestHost
          ? csrf.find((origin) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) &&
            origin.slice("http://".length) === requestHost)
          : undefined;
        // Upload fields resolve relative paths against serverURL, even on a local alias.
        for (const field of ["url", "thumbnailURL"] as const) {
          const url = doc[field];
          if (typeof url !== "string") continue;
          const filePath = serverURL && url.startsWith(serverURL + localFiles)
            ? url.slice(serverURL.length)
            : url;
          if (filePath.startsWith(localFiles)) doc[field] = (localOrigin ?? "") + filePath;
        }
        return doc;
      },
    ],
  },
  upload: {
    staticDir: mediaStoragePath,
    pasteURL: false,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  admin: {
    hideAPIURL: true,
    group: "Contenido",
    useAsTitle: "alt",
    description:
      "Las fotos nuevas reciben un punto de enfoque automático si no has elegido uno. Puedes ajustarlo al editar la imagen para indicar qué zona debe mantenerse visible en portadas, categorías y círculos. La foto original se conserva.",
  },
  fields: [
    {
      name: "framingPreview",
      type: "ui",
      admin: { components: { Field: "@/components/admin/MediaFramingPreview" } },
    },
    {
      name: "alt",
      label: "Texto alternativo",
      type: "text",
      localized: true,
      required: true,
      admin: {
        placeholder: "Ej.: Oficina con escritorios limpios y ordenados",
      },
    },
    {
      name: "credit",
      label: "Crédito",
      type: "text",
      admin: { placeholder: "Ej.: Foto de MAGIE Facility Service" },
    },
  ],
};
