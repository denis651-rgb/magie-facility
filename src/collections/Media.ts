import type { CollectionConfig } from "payload";

import { administratorOnly, adminWrites } from "../access/roles";
import { automaticImageFocus } from "../hooks/automaticImageFocus";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Archivo multimedia", plural: "Archivos multimedia" },
  access: { ...adminWrites, read: administratorOnly },
  hooks: {
    beforeOperation: [automaticImageFocus],
    afterRead: [
      ({ doc, req }) => {
        const { serverURL, routes } = req.payload.config;
        const localFiles = `${serverURL}${routes.api}/media/file/`;
        // Keep private file requests on the same origin as the admin session.
        for (const field of ["url", "thumbnailURL"] as const) {
          const url = doc[field];
          if (serverURL && typeof url === "string" && url.startsWith(localFiles)) {
            doc[field] = url.slice(serverURL.length);
          }
        }
        return doc;
      },
    ],
  },
  upload: {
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
  // TODO: política de tamaño, almacenaje persistente y control de borrado.
};
