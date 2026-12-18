import type { CollectionConfig } from "payload";

import { administratorOnly, adminWrites } from "../access/roles";
import { automaticImageFocus } from "../hooks/automaticImageFocus";
import { refreshOrganizedImage } from "../hooks/organizeEditorialImages";
import { loadAmplifyImageForEdit, removeUnownedAmplifyImage, serveAmplifyMedia, storeAmplifyImage, useAmplifyMedia } from "../lib/amplify-media";
import { mediaStoragePath } from "../lib/media-storage";
import { localUploadURL } from "../lib/admin-upload-url";
import { preventLinkedUploadDeletion, protectUsedUpload, uploadRetentionFields, uploadWriteTransaction } from "../lib/upload-lifecycle";
import { adminPreviewField } from "./adminPreviewField";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Archivo", plural: "Fotos y archivos" },
  defaultPopulate: { alt: true, filename: true, url: true, thumbnailURL: true, focalX: true, focalY: true, desktopFocalX: true, desktopFocalY: true, desktopZoom: true, mobileFocalX: true, mobileFocalY: true, mobileZoom: true, categoryFocalX: true, categoryFocalY: true, categoryZoom: true, circleFocalX: true, circleFocalY: true, circleZoom: true, loginFocalX: true, loginFocalY: true, loginZoom: true, loginCircular: true },
  disableBulkEdit: true,
  disableBulkDelete: true,
  access: { ...adminWrites, read: administratorOnly, delete: () => false },
  hooks: {
    beforeOperation: [protectUsedUpload, automaticImageFocus, ...(useAmplifyMedia ? [loadAmplifyImageForEdit] : [])],
    beforeChange: useAmplifyMedia ? [storeAmplifyImage] : undefined,
    beforeDelete: [preventLinkedUploadDeletion],
    afterChange: [refreshOrganizedImage],
    afterDelete: useAmplifyMedia ? [async ({ doc, req }) => {
      if (doc.filename) await removeUnownedAmplifyImage(await uploadWriteTransaction(req), doc.filename);
      return doc;
    }] : undefined,
    afterRead: [
      ({ doc, req }) => {
        const { routes, csrf } = req.payload.config;
        const localFiles = `${routes.api}/media/file/`;
        const requestHost = req.headers.get("host");
        const localOrigin = process.env.NODE_ENV === "development" && requestHost
          ? csrf.find((origin) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) &&
            origin.slice("http://".length) === requestHost)
          : undefined;
        // Upload fields resolve relative paths against serverURL, even on a local alias.
        for (const field of ["url", "thumbnailURL"] as const) {
          const filePath = localUploadURL(doc[field], "media", routes.api);
          if (filePath.startsWith(localFiles)) doc[field] = (localOrigin ?? "") + filePath;
        }
        if (!doc.url && typeof doc.filename === "string" && doc.filename) {
          doc.url = (localOrigin ?? "") + localFiles + encodeURIComponent(doc.filename);
        }
        return doc;
      },
    ],
  },
  upload: {
    staticDir: mediaStoragePath,
    disableLocalStorage: useAmplifyMedia,
    handlers: useAmplifyMedia ? [serveAmplifyMedia] : undefined,
    pasteURL: false,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  admin: {
    hideAPIURL: true,
    group: "Contenido",
    useAsTitle: "alt",
    defaultColumns: ["adminPreview"],
    description:
      "Las fotos nuevas reciben un punto de enfoque automático si no has elegido uno. Puedes ajustarlo al editar la imagen para indicar qué zona debe mantenerse visible en portadas, categorías y círculos. La foto original se conserva.",
  },
  fields: [
    adminPreviewField,
    ...uploadRetentionFields,
    { name: "desktopFocalX", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "desktopFocalY", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "desktopZoom", type: "number", min: 100, max: 180, admin: { hidden: true } },
    { name: "mobileFocalX", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "mobileFocalY", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "mobileZoom", type: "number", min: 100, max: 180, admin: { hidden: true } },
    { name: "categoryFocalX", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "categoryFocalY", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "categoryZoom", type: "number", min: 100, max: 180, admin: { hidden: true } },
    { name: "circleFocalX", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "circleFocalY", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "circleZoom", type: "number", min: 100, max: 180, admin: { hidden: true } },
    { name: "loginFocalX", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "loginFocalY", type: "number", min: 0, max: 100, admin: { hidden: true } },
    { name: "loginZoom", type: "number", min: 50, max: 200, admin: { hidden: true } },
    { name: "loginCircular", type: "checkbox", defaultValue: true, admin: { hidden: true } },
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
