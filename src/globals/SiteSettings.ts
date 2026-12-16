import type { GlobalConfig } from "payload";

import { administratorOnly } from "../access/roles";
import { typographyControls, typographyDefault, typographyMax, typographyMin } from "../lib/site-typography";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Configuración del sitio",
  admin: { hideAPIURL: true, group: "Configuración" },
  access: { read: administratorOnly, update: administratorOnly },
  fields: [
    {
      name: "typography",
      label: "Tipografía del sitio",
      type: "group",
      admin: {
        hidden: true,
        description: "Tamaños en porcentaje. Puedes previsualizarlos desde la barra del editor visual de cualquier página.",
      },
      fields: typographyControls.map(({ name, label }) => ({
        name,
        label,
        type: "number",
        min: typographyMin,
        max: typographyMax,
        defaultValue: typographyDefault,
      })),
    },
    {
      name: "whatsappGreeting",
      label: "Saludo del botón de WhatsApp",
      type: "text",
      localized: true,
      admin: { placeholder: "Hola ¿cómo puedo ayudar?" },
    },
    {
      name: "whatsappWelcome",
      label: "Texto del recuadro de atención",
      type: "textarea",
      localized: true,
      admin: {
        placeholder:
          "Nuestro equipo de atención está aquí para responder a tus preguntas. ¡Cuéntanos qué necesitas!",
      },
    },
    {
      name: "favicon",
      label: "Ícono del sitio",
      type: "upload",
      relationTo: "media",
      admin: { description: "Se usa como icono de la pestaña cuando no hay un logotipo disponible en Datos de la empresa." },
    },
    {
      name: "whatsappDefaultMessage",
      label: "Mensaje predeterminado de WhatsApp",
      type: "textarea",
      localized: true,
    },
    {
      name: "seoDefaultTitle",
      label: "Título SEO predeterminado",
      type: "text",
      localized: true,
    },
    {
      name: "seoDefaultDescription",
      label: "Descripción SEO predeterminada",
      type: "textarea",
      localized: true,
    },
  ],
};
