import type { CollectionConfig } from "payload";

import {
  administratorOnly,
  adminWrites,
  ignorePublicDraftRequests,
  publishedOrAdministrator,
} from "../access/roles";
import { automaticSlugField, deriveSlugFrom } from "../hooks/automaticSlug";

import { aboutFields } from "../blocks/AboutFields";
import { servicesFields } from "../blocks/ServicesFields";

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Página", plural: "Páginas" },
  admin: {
    hideAPIURL: true,
    group: "Contenido",
    useAsTitle: "title",
    defaultColumns: ["title", "heroImage", "pageDesign", "_status", "updatedAt"],
  },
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
      name: "title",
      label: "Título",
      type: "text",
      localized: true,
      required: true,
    },
    {
      name: "heroImage",
      label: "Imagen principal (opcional)",
      type: "upload",
      relationTo: "media",
    },
    { ...automaticSlugField, unique: true },
    {
      name: "pageDesign",
      label: "Diseño de página",
      type: "select",
      defaultValue: "standard",
      options: [
        { label: "Página de contenido", value: "standard" },
        { label: "Nosotros", value: "about" },
        { label: "Servicios", value: "services" },
      ],
    },
    aboutFields,
    servicesFields,
    {
      name: "showServices",
      label: "Mostrar catálogo de servicios al final",
      type: "checkbox",
      defaultValue: false,
      admin: {
        condition: (data) => !["about", "services"].includes(data.pageDesign),
        description:
          "Añade automáticamente los servicios publicados, sus fotos y el enlace a cada ficha después del contenido de esta página.",
      },
    },
    {
      type: "row",
      admin: {
        condition: (data) => !["about", "services"].includes(data.pageDesign),
      },
      fields: [
        {
          name: "content",
          label: "Contenido",
          type: "richText",
          localized: true,
          admin: {
            description:
              "Escribe el texto de la página. Puedes usar títulos, listas y enlaces. Guarda un borrador o publica cuando esté lista.",
          },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Opciones para Google",
      admin: { initCollapsed: true },
      fields: [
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
    },
  ],
};
