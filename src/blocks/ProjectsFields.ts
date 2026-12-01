import type { Field, TextField, TextareaField } from "payload";

const text = (
  name: string,
  label: string,
  multiline = false,
): TextField | TextareaField =>
  multiline
    ? { name, label, type: "textarea", localized: true }
    : { name, label, type: "text", localized: true };

export const projectsFields: Field = {
  name: "projectsContent",
  label: "Contenido de Trabajos realizados",
  type: "group",
  admin: { condition: (data) => data.pageDesign === "projects" },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Encabezado",
          description:
            "Textos principales de la portada de Trabajos realizados. Si dejas un campo vacío, se usa el texto predeterminado del idioma.",
          fields: [
            text("eyebrow", "Texto superior"),
            text("title", "Título principal"),
            text("intro", "Descripción introductoria", true),
            text("countLabel", "Etiqueta del contador"),
          ],
        },
        {
          label: "Galería y fichas",
          description:
            "Los trabajos realizados y sus fotos se administran en Contenido → Trabajos realizados. Aquí editas los textos y botones que acompañan al listado.",
          fields: [
            text("servicesLabel", "Etiqueta de servicios vinculados"),
            text("projectContactLabel", "Texto del enlace de cotización"),
            {
              ...text(
                "projectQuoteMessage",
                "Mensaje inicial de WhatsApp",
                true,
              ),
              admin: {
                description:
                  "Prefijo del mensaje cuando el visitante solicita una cotización similar; el nombre del trabajo se añade al final.",
              },
            },
            text("relatedMediaLabel", "Etiqueta de enlaces multimedia"),
            text("openPhotoLabel", "Texto para ampliar fotografía"),
            text("emptyTitle", "Título cuando no hay trabajos publicados"),
            text("emptyText", "Mensaje cuando no hay trabajos publicados", true),
          ],
        },
        {
          label: "Bloque de contacto",
          fields: [
            text("contactTitle", "Título del bloque final"),
            text("contactText", "Invitación a contactar", true),
            text("contactLabel", "Texto del botón"),
          ],
        },
      ],
    },
  ],
};
