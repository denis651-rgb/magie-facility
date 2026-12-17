import type { GlobalConfig } from "payload";

import { administratorOnly } from "../access/roles";
import { organizeBrandMedia } from "../hooks/organizeEditorialImages";
import { typographyControls, typographyDefault, typographyMax, typographyMin } from "../lib/site-typography";
import { serializeGlobalUploadChange } from "../lib/upload-lifecycle";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Configuración del sitio",
  admin: {
    hideAPIURL: true,
    group: "Configuración",
    description:
      "Ajustes generales del sitio. Los cambios se ven en la vista previa y se aplican al guardar.",
  },
  access: { read: administratorOnly, update: administratorOnly },
  hooks: { beforeChange: [serializeGlobalUploadChange], afterChange: [organizeBrandMedia] },
  fields: [
    {
      name: "settingsLivePreview",
      type: "ui",
      admin: {
        components: {
          Field: "@/components/admin/SiteSettingsLiveField",
        },
      },
    },
    {
      name: "favicon",
      label: "Ícono del sitio",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "Imagen pequeña que aparece en la pestaña del navegador y en favoritos. Si no eliges una, se usará el logotipo.",
      },
    },
    {
      name: "whatsappDefaultMessage",
      label: "Mensaje predeterminado de WhatsApp",
      type: "textarea",
      localized: true,
      admin: {
        description:
          "Este es el primer mensaje que se escribe automáticamente cuando alguien abre WhatsApp desde el sitio.",
        placeholder:
          "Hola, me gustaría recibir más información sobre sus servicios de limpieza.",
        rows: 4,
      },
    },
    {
      name: "typography",
      label: "Tipografía del sitio",
      type: "group",
      admin: {
        hidden: true,
        description:
          "Tamaños en porcentaje. Puedes previsualizarlos desde la barra del editor visual de cualquier página.",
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
  ],
};
