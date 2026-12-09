import type { Field } from "payload";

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

export const contactFields: Field = {
  name: "contact",
  label: "Contenido de Contacto",
  type: "group",
  admin: {
    condition: (data) => data.pageDesign === "contact",
    description:
      "El teléfono, WhatsApp, correo, dirección del mapa y perfiles se editan en Datos de la empresa.",
  },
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
            text("sideTitle", "Título junto al mapa"),
            text("sideDescription", "Descripción junto al mapa", true),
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
          label: "Preguntas frecuentes",
          fields: [
            { name: "showFaq", label: "Mostrar preguntas frecuentes", type: "checkbox", defaultValue: true },
            text("faqTitle", "Título de preguntas frecuentes"),
            {
              name: "faqs",
              label: "Preguntas y respuestas",
              type: "array",
              localized: true,
              maxRows: 50,
              labels: { singular: "Pregunta", plural: "Preguntas" },
              admin: { description: "Añade, ordena o elimina preguntas. Revisa las respuestas para que reflejen las condiciones reales de MAGIE. Cada idioma tiene su propia lista." },
              fields: [
                { name: "question", label: "Pregunta", type: "text", required: true, maxLength: 500 },
                { name: "answer", label: "Respuesta", type: "textarea", required: true, maxLength: 12000 },
              ],
            },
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
