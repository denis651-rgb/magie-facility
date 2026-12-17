import type { CollectionConfig } from "payload";
import { administratorOnly, adminWrites } from "../access/roles";
import { refreshOrganizedImage } from "../hooks/organizeEditorialImages";
import { homeVideoStoragePath } from "../lib/home-video-storage";
import { preventLinkedUploadDeletion, protectUsedUpload, uploadRetentionFields } from "../lib/upload-lifecycle";
import { adminPreviewField } from "./adminPreviewField";

export const HomeVideos: CollectionConfig = {
  slug: "home-videos",
  labels: { singular: "Video de Inicio", plural: "Videos de Inicio" },
  defaultPopulate: { filename: true, url: true, thumbnailURL: true },
  admin: {
    group: "Contenido",
    useAsTitle: "filename",
    hideAPIURL: true,
    defaultColumns: ["adminPreview"],
    description: "Videos que puedes elegir para la portada de Inicio.",
  },
  access: { ...adminWrites, read: administratorOnly },
  hooks: {
    beforeOperation: [protectUsedUpload],
    beforeDelete: [preventLinkedUploadDeletion],
    afterChange: [refreshOrganizedImage],
  },
  upload: {
    staticDir: homeVideoStoragePath,
    mimeTypes: ["video/mp4", "video/webm"],
    pasteURL: false,
  },
  fields: [adminPreviewField, ...uploadRetentionFields],
};
