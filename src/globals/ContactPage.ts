import type { Field, GlobalConfig } from "payload";
import { administratorOnly } from "../access/roles";
import { contactMessages } from "../i18n/contact-messages";
import { isLocale } from "../i18n/config";

function text(
  name: keyof typeof contactMessages.es,
  label: string,
  multiline = false,
): Field {
  const base = {
    name,
    label,
    localized: true,
    defaultValue: ({ locale }: { locale?: string }) =>
      contactMessages[locale && isLocale(locale) ? locale : "es"][name],
  };
  return multiline ? { ...base, type: "textarea" } : { ...base, type: "text" };
}

export const ContactPage: GlobalConfig = {
  slug: "contact-page",
  label: "Página de contacto",
  admin: {
    hidden: true,
    group: "Configuración",
    hideAPIURL: true,
    description:
      "Edita el diseño de Contacto. El logotipo, teléfono, correo y perfiles se gestionan en Datos de la empresa.",
  },
  access: { read: administratorOnly, update: administratorOnly },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Presentación",
          fields: [
            text("eyebrow", "Texto sobre el título"),
            text("title", "Título principal"),
            text("intro", "Introducción", true),
            text("sideTitle", "Frase junto al logotipo"),
            text("sideDescription", "Descripción junto al logotipo", true),
          ],
        },
        {
          label: "Formulario",
          fields: [
            text("formTitle", "Título del formulario"),
            text("formDescription", "Descripción del formulario", true),
            {
              name: "submissionChannel",
              label: "Canal de la solicitud",
              type: "select",
              defaultValue: "whatsapp",
              required: true,
              options: [
                { label: "WhatsApp", value: "whatsapp" },
                { label: "Aplicación de correo del visitante", value: "email" },
              ],
              admin: {
                description:
                  "Se prepara una solicitud que el visitante revisa y envía desde WhatsApp o su correo. No se almacenan solicitudes ni se envían correos automáticamente. Configura el destinatario en Datos de la empresa.",
              },
            },
            text("buttonLabel", "Texto del botón"),
            text("messagePrefix", "Saludo del mensaje preparado", true),
            text("firstNameLabel", "Etiqueta: nombre"),
            text("firstNamePlaceholder", "Ayuda: nombre"),
            text("lastNameLabel", "Etiqueta: apellido"),
            text("lastNamePlaceholder", "Ayuda: apellido"),
            text("cityLabel", "Etiqueta: ciudad (texto libre)"),
            text("cityPlaceholder", "Ayuda: ciudad"),
            text("subjectLabel", "Etiqueta: asunto"),
            text("subjectPlaceholder", "Ayuda: asunto"),
            text("messageLabel", "Etiqueta: mensaje"),
            text("messagePlaceholder", "Ayuda: mensaje"),
          ],
        },
        {
          label: "Redes sociales",
          fields: [
            {
              name: "showSocial",
              label: "Mostrar sección de redes sociales",
              type: "checkbox",
              defaultValue: true,
            },
            text("socialEyebrow", "Texto pequeño de redes"),
            text("socialTitle", "Título de redes"),
            text("socialDescription", "Descripción de redes", true),
          ],
        },
      ],
    },
  ],
};
