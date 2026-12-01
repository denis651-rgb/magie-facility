import type { GlobalConfig } from "payload";

import { administratorOnly } from "../access/roles";
import { mainRoutes } from "../lib/menu-routes";

export const Navigation: GlobalConfig = {
  slug: "navigation",
  label: "Menú del sitio",
  admin: {
    hideAPIURL: true,
    group: "Configuración",
    description:
      "Ordena los enlaces del encabezado y del pie compartidos por todas las páginas.",
  },
  access: { read: administratorOnly, update: administratorOnly },
  fields: [
    {
      name: "homePage",
      label: "Página principal",
      type: "relationship",
      relationTo: "pages",
      filterOptions: { _status: { equals: "published" } },
      admin: {
        description:
          "Elige la página publicada que se mostrará al abrir el sitio.",
      },
    },
    {
      name: "menuItems",
      label: "Opciones del menú",
      type: "array",
      labels: { singular: "Opción", plural: "Opciones" },
      defaultValue: [],
      fields: [
        {
          name: "destination",
          label: "Sección o tipo de enlace",
          type: "select",
          required: true,
          defaultValue: "page",
          admin: {
            description:
              "Elige una sección fija del sitio (ej. Trabajos realizados, Contacto) o «Una página que he creado».",
          },
          options: [
            ...mainRoutes.map((route) => ({
              label: route.labelES,
              value: route.value,
            })),
            { label: "Una página que he creado", value: "page" },
          ],
        },
        {
          name: "page",
          label: "Página publicada",
          type: "relationship",
          relationTo: "pages",
          filterOptions: { _status: { equals: "published" } },
          validate: (
            value: unknown,
            { siblingData }: { siblingData?: { destination?: string } },
          ) =>
            siblingData?.destination === "page"
              ? Boolean(value) || "Selecciona una página creada."
              : true,
          admin: {
            description:
              "Obligatorio si elegiste «Una página que he creado». En secciones fijas déjalo vacío para abrir su página propia (ej. /es/trabajos).",
          },
        },
        {
          name: "menuLabel",
          label: "Texto del menú (opcional)",
          type: "text",
          localized: true,
          admin: {
            description:
              "Déjalo vacío para usar automáticamente el nombre de la página.",
          },
        },
      ],
    },
    {
      name: "headerLinks",
      label: "Enlaces anteriores",
      type: "array",
      admin: { hidden: true },
      fields: [
        { name: "label", type: "text", localized: true, required: true },
        { name: "href", type: "text", required: true },
      ],
    },
    {
      name: "footerText",
      label: "Texto del pie de página",
      type: "textarea",
      localized: true,
      admin: { description: "Este texto aparece debajo del pie en todas las páginas. Puedes editarlo en cada idioma." },
    },
  ],
};
