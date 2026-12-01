import type { CollectionConfig } from "payload";

import {
  administratorOnly,
  adminWrites,
  ignorePublicDraftRequests,
  publishedOrAdministrator,
} from "../access/roles";
import { automaticSlugField, deriveSlugFrom } from "../hooks/automaticSlug";

import { aboutFields } from "../blocks/AboutFields";

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Página", plural: "Páginas" },
  admin: { hideAPIURL: true, group: "Contenido", useAsTitle: "title" },
  versions: { drafts: true },
  access: {
    ...adminWrites,
    read: publishedOrAdministrator,
    readVersions: administratorOnly,
  },
  hooks: {
    beforeOperation: [ignorePublicDraftRequests],
    beforeValidate: [deriveSlugFrom("title")],
  },
  fields: [
    {
      name: "pageDesign",
      label: "Diseño de página",
      type: "select",
      defaultValue: "standard",
      options: [
        { label: "Página de contenido", value: "standard" },
        { label: "Nosotros", value: "about" },
      ],
    },
    aboutFields,
    {
      name: "showServices",
      label: "Mostrar catálogo completo de servicios",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Añade automáticamente los servicios publicados, sus fotos y los enlaces a sus fichas.",
      },
    },
    {
      name: "title",
      label: "Título",
      type: "text",
      localized: true,
      required: true,
      admin: {
        description: "En la portada, este texto será el titular principal que verán tus clientes.",
      },
    },
    { ...automaticSlugField, unique: true },
    {
      name: "heroImage",
      label: "Imagen principal (opcional)",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Si eliges esta página como portada, la imagen se mostrará junto al título de Inicio.",
      },
    },
    {
      name: "content",
      label: "Contenido",
      type: "richText",
      localized: true,
      admin: {
        description:
          "En la portada, este texto aparece en la presentación de la empresa. Puedes usar títulos, listas y enlaces.",
      },
    },
    {
      name: "seoTitle",
      label: "Título en buscadores (opcional)",
      type: "text",
      localized: true,
    },
    {
      name: "seoDescription",
      label: "Resumen en buscadores (opcional)",
      type: "textarea",
      localized: true,
    },
  ],
};
