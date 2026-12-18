import type { Field, SelectField, TextField } from "payload";
import { youtubeVideoId } from "@/lib/youtube-video";
import { directAboutBannerVideo } from "@/lib/about-banner-video";

export const aboutBannerMediaField = {
  name: "bannerMedia",
  label: "Tipo de portada",
  type: "select",
  defaultValue: "video",
  options: [
    { label: "Video", value: "video" },
    { label: "Imagen", value: "image" },
  ],
  admin: {
    description: "Para la opción Imagen se usa la imagen principal de la página.",
    isClearable: false,
    isSortable: false,
    placeholder: "Elige el tipo de portada",
  },
} satisfies SelectField;

export const aboutBannerVideoField = {
  name: "bannerVideoUrl",
  label: "Enlace directo del video de portada",
  type: "text",
  maxLength: 2048,
  admin: {
    description: "Pega un enlace HTTPS directo a un archivo MP4 o WebM. Si el campo está vacío o contiene un enlace anterior de YouTube, se usa el video local.",
  },
  validate: (value: unknown) => {
    if (value == null) return true;
    if (typeof value === "string" && (!value.trim() || (value.length <= 2048 && (directAboutBannerVideo(value) || youtubeVideoId(value))))) {
      return true;
    }
    return "Ingresa un enlace HTTPS directo a un archivo MP4 o WebM.";
  },
} satisfies TextField;

export const aboutIntroMediaField = {
  name: "introMedia",
  label: "Contenido multimedia de ¿Quiénes somos?",
  type: "select",
  defaultValue: "images",
  options: [
    { label: "Dos fotografías", value: "images" },
    { label: "Video de YouTube", value: "video" },
  ],
  admin: { isClearable: false, isSortable: false, placeholder: "Elige imágenes o video" },
} satisfies SelectField;

export const aboutIntroVideoField = {
  name: "introVideoUrl",
  label: "Enlace de YouTube",
  type: "text",
  maxLength: 2048,
  admin: {
    condition: (_, siblingData) => siblingData?.introMedia === "video",
    description: "Pega el enlace HTTPS de un video de YouTube. Se reproducirá automáticamente sin sonido, con controles propios del reproductor.",
    placeholder: "https://www.youtube.com/watch?v=…",
  },
  validate: (value: unknown, { siblingData }) => {
    if (!siblingData || !("introMedia" in siblingData) || siblingData.introMedia !== "video") return true;
    return typeof value === "string" && value.length <= 2048 && Boolean(youtubeVideoId(value))
      ? true : "Ingresa un enlace válido de un video de YouTube.";
  },
} satisfies TextField;

export const aboutFields: Field = {
  name: "about",
  label: "Contenido de Nosotros",
  type: "group",
  admin: { condition: (data) => data.pageDesign === "about" },
  fields: [
    {
      name: "sectionCopy",
      label: "Textos de las secciones",
      type: "json",
      localized: true,
      admin: { components: { Field: "@/components/admin/AboutSectionCopyField" } },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Banner y presentación",
          fields: [
            aboutBannerMediaField,
            aboutBannerVideoField,
            {
              name: "bannerTitle",
              label: "Título del banner",
              type: "text",
              localized: true,
            },
            {
              name: "bannerSubtitle",
              label: "Subtítulo del banner",
              type: "textarea",
              localized: true,
            },
            {
              name: "introTitle",
              label: "Título de la presentación",
              type: "text",
              localized: true,
            },
            {
              name: "introText",
              label: "Presentación de la empresa",
              type: "textarea",
              localized: true,
              admin: {
                description:
                  "Si lo dejas vacío, se muestra el Contenido que ya escribiste en esta página.",
              },
            },
            aboutIntroMediaField,
            aboutIntroVideoField,
            {
              name: "firstImage",
              label: "Primera fotografía",
              type: "upload",
              relationTo: "media",
              admin: { condition: (_, siblingData) => siblingData?.introMedia !== "video" },
            },
            {
              name: "secondImage",
              label: "Segunda fotografía",
              type: "upload",
              relationTo: "media",
              admin: { condition: (_, siblingData) => siblingData?.introMedia !== "video" },
            },
            {
              name: "buttonLabel",
              label: "Texto del botón de cotización",
              type: "text",
              localized: true,
            },
          ],
        },
        {
          label: "Trayectoria y cobertura",
          fields: [
            { name: "statsEnabled", label: "Mostrar la sección", type: "checkbox", defaultValue: true },
            { name: "statsTitle", label: "Título de la sección", type: "text", localized: true },
            {
              name: "experienceValue", label: "Años de experiencia", type: "text", localized: true,
              admin: { description: "Puedes escribir una cifra como +5." },
            },
            { name: "experienceLabel", label: "Texto de experiencia", type: "text", localized: true },
            {
              name: "citiesValue", label: "Número de ciudades atendidas", type: "text", localized: true,
              admin: { description: "La tarjeta de ciudades se muestra cuando este campo tiene un valor." },
            },
            { name: "citiesLabel", label: "Texto de cobertura", type: "text", localized: true },
            { name: "trainedStaffValue", label: "Porcentaje de personal capacitado", type: "text", localized: true },
            { name: "trainedStaffLabel", label: "Texto de personal capacitado", type: "text", localized: true },
          ],
        },
        {
          label: "Valores",
          fields: [
            {
              name: "valuesTitle",
              label: "Título de la sección",
              type: "text",
              localized: true,
            },
            {
              name: "values",
              label: "Valores corporativos",
              type: "array",
              localized: true,
              fields: [
                { name: "label", label: "Valor", type: "text", required: true },
              ],
            },
          ],
        },
        {
          label: "Misión y visión",
          fields: [
            {
              name: "purposeTitle",
              label: "Título destacado",
              type: "textarea",
              localized: true,
            },
            {
              name: "missionTitle",
              label: "Título de misión",
              type: "text",
              localized: true,
            },
            {
              name: "mission",
              label: "Misión",
              type: "textarea",
              localized: true,
            },
            {
              name: "visionTitle",
              label: "Título de visión",
              type: "text",
              localized: true,
            },
            {
              name: "vision",
              label: "Visión",
              type: "textarea",
              localized: true,
            },
            {
              name: "approved",
              label: "Textos corporativos revisados y aprobados",
              type: "checkbox",
              localized: true,
              defaultValue: false,
              admin: {
                description:
                  "Hasta que marques esta opción se mostrará una nota de contenido provisional.",
              },
            },
          ],
        },
      ],
    },
  ],
};
