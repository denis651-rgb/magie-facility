import type { Field, TextField, TextareaField } from "payload";
const text = (
  name: string,
  label: string,
  multiline = false,
): TextField | TextareaField =>
  multiline
    ? { name, label, type: "textarea", localized: true }
    : { name, label, type: "text", localized: true };
export const servicesFields: Field = {
  name: "servicesContent",
  label: "Contenido de Servicios",
  type: "group",
  admin: { condition: (data) => data.pageDesign === "services" },
  fields: [
    {
      name: "sectionCopy",
      label: "Textos complementarios de Servicios",
      type: "json",
      localized: true,
      admin: { components: { Field: "@/components/admin/ServicesSectionCopyField" } },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Portada",
          description:
            "La fotografía de fondo es la Imagen principal de esta página. Su punto de enfoque se ajusta al editar la imagen.",
          fields: [
            text("heroEyebrow", "Texto superior (opcional)"),
            text("heroTitle", "Título de la portada (opcional)"),
            text("heroSubtitle", "Subtítulo de la portada (opcional)", true),
            {
              type: "collapsible",
              label: "Ajustes visuales de la portada",
              admin: { initCollapsed: true },
              fields: [
                {
                  name: "heroOverlay",
                  label: "Oscurecimiento del fondo",
                  type: "number",
                  min: 0.45,
                  max: 0.85,
                  defaultValue: 0.6,
                  admin: {
                    step: 0.05,
                    description:
                      "Entre 0,45 y 0,85. Un valor mayor oscurece más la fotografía para facilitar la lectura.",
                  },
                },
                {
                  name: "heroParallax",
                  label: "Movimiento suave del fondo al desplazarse",
                  type: "checkbox",
                  defaultValue: true,
                  admin: {
                    description:
                      "Solo se aplica en escritorio. Se desactiva cuando el visitante prefiere movimiento reducido.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Presentación",
          fields: [
            { name: "presentationImage", label: "Imagen de presentación", type: "upload", relationTo: "media", admin: { components: { Field: "@/components/admin/VersionedImageField#VersionedImageField" } } },
            text("introTitle", "Título de la presentación"),
            text("introText", "Presentación de los servicios", true),
            text("approachTitle", "Título de la propuesta"),
            text("approachText", "Cómo atendemos cada solicitud", true),
          ],
        },
        {
          label: "Catálogo y categorías",
          description:
            "Las categorías, imágenes y fichas se administran desde Catálogo. Aquí solo editas los textos que acompañan al listado.",
          fields: [
            text("catalogTitle", "Título de la sección de categorías"),
            text("catalogIntro", "Introducción de las categorías", true),
            text("allLabel", "Texto del filtro para ver todos"),
            text("readLabel", "Texto para abrir una ficha"),
            text("emptyText", "Mensaje cuando no hay servicios", true),
          ],
        },
        {
          label: "Solicitud de cotización",
          fields: [
            text("quoteTitle", "Título del bloque de cotización"),
            text("quoteText", "Invitación a solicitar cotización", true),
            text("quoteLabel", "Texto del botón"),
            {
              ...text("quoteMessage", "Mensaje inicial de WhatsApp", true),
              admin: {
                description:
                  "Mensaje que recibirá la empresa cuando el visitante abra WhatsApp. El número se configura en Datos de la empresa.",
              },
            },
          ],
        },
      ],
    },
  ],
};
