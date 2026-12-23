import type { CollectionConfig } from "payload";

import {
  administratorOnly,
  adminWrites,
  ignorePublicDraftRequests,
  publishedOrAdministrator,
} from "../access/roles";
import { automaticSlugField, deriveSlugFrom } from "../hooks/automaticSlug";
import { organizePageMedia, removePageMedia } from "../hooks/organizeEditorialImages";

import { whyChooseUsFields } from "../blocks/WhyChooseUsFields";
import { contactFields } from "../blocks/ContactFields";
import { aboutFields } from "../blocks/AboutFields";
import { homeFields } from "../blocks/HomeFields";
import { projectsFields } from "../blocks/ProjectsFields";
import { servicesFields } from "../blocks/ServicesFields";
import { adminPreviewField } from "./adminPreviewField";
import { editorialVersions, retainEditorialHistory } from "../lib/editorial-history";
import { serializeUploadChanges } from "../lib/upload-lifecycle";

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Página", plural: "Páginas" },
  admin: {
    hideAPIURL: true,
    group: "Contenido",
    useAsTitle: "title",
    defaultColumns: ["adminPreview"],
    components: { views: { edit: { version: { actions: ["@/components/admin/PageVersionPreviewLink"] } } } },
  },
  versions: editorialVersions,
  access: {
    ...adminWrites,
    read: publishedOrAdministrator,
    readVersions: administratorOnly,
  },
  hooks: {
    beforeOperation: [serializeUploadChanges, ignorePublicDraftRequests],
    beforeValidate: [deriveSlugFrom("title")],
    afterChange: [retainEditorialHistory, organizePageMedia],
    afterDelete: [removePageMedia],
  },
  fields: [
    adminPreviewField,
    {
      name: "visualEditor",
      type: "ui",
      admin: {
        condition: (data) => ["standard", "why-choose-us", "contact", "about", "home", "services", "projects"].includes(data.pageDesign),
        disableListColumn: true,
        components: { Field: "@/components/admin/PageVisualEditor" },
      },
    },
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
      admin: {
        components: {
          Field: "@/components/admin/BannerImageField#PageHeroImageField",
        },
      },
    },
    { ...automaticSlugField, unique: true },
    {
      name: "pageDesign",
      label: "Diseño de página",
      type: "select",
      defaultValue: "standard",
      options: [
        { label: "Inicio", value: "home" },
        { label: "Página de contenido", value: "standard" },
        { label: "Nosotros", value: "about" },
        { label: "¿Por qué elegirnos?", value: "why-choose-us" },
        { label: "Contacto", value: "contact" },
        { label: "Servicios", value: "services" },
        { label: "Trabajos realizados", value: "projects" },
      ],
    },
    homeFields,
    aboutFields,
    {
      name: 'homeContent',
      label: 'Enlaces y botones de Inicio',
      type: 'json',
      localized: true,
      admin: {
        condition: data => data.pageDesign === 'home',
        components: {Field:'@/components/admin/HomeContentField'},
      },
    },
    whyChooseUsFields,
    contactFields,
    servicesFields,
    projectsFields,
    {
      name: "showServices",
      label: "Mostrar catálogo completo de servicios",
      type: "checkbox",
      defaultValue: false,
      admin: {
        condition: (data) =>
          !["about", "services", "projects", "contact"].includes(
            data.pageDesign,
          ),
        description:
          "Añade automáticamente los servicios publicados, sus fotos y los enlaces a sus fichas.",
      },
    },
    {
      type: "row",
      admin: {
        condition: (data) =>
          !["home", "about", "services", "projects", "contact"].includes(
            data.pageDesign,
          ),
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
      label: "Buscadores y redes sociales",
      admin: { initCollapsed: true },
      fields: [
        {
          name: "seoTitle",
          label: "Título en buscadores y redes sociales (opcional)",
          type: "text",
          localized: true,
        },
        {
          name: "seoDescription",
          label: "Resumen en buscadores y redes sociales (opcional)",
          type: "textarea",
          localized: true,
        },
        { name: "socialPreview", type: "ui", admin: { components: { Field: "@/components/admin/SocialPreviewField" } } },
      ],
    },
  ],
};
