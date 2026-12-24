import type { Field, TextField, TextareaField } from "payload";

const text = (
  name: string,
  label: string,
  multiline = false,
): TextField | TextareaField =>
  multiline
    ? { name, label, type: "textarea", admin:{hidden:name.startsWith('quote')} }
    : { name, label, type: "text", admin:{hidden:name.startsWith('quote')} };

export const homeFields: Field = {
  name: "home",
  label: "Contenido de Inicio",
  type: "array",
  localized: true,
  minRows: 1,
  maxRows: 1,
  labels: {
    singular: "Configuración de Inicio",
    plural: "Configuración de Inicio",
  },
  admin: {
    condition: (data) => data.pageDesign === "home",
    initCollapsed: false,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Portada y propósito",
          description:
            "Textos de la portada principal y del bloque «Una empresa con propósito». Si dejas algún campo vacío, se usará el texto predeterminado del idioma.",
          fields: [
            {
              name: "heroVideo",
              label: "Video de fondo de la portada",
              type: "upload",
              relationTo: "home-videos",
              admin: {
                description:
                  "Arrastra un video aquí o pulsa para seleccionarlo desde tu dispositivo. Acepta MP4 y WebM. Si lo dejas vacío, seguirá apareciendo el video actual de MAGIE. Se guarda por idioma.",
              },
            },
            text("headline", "Titular principal"),
            text("intro", "Descripción de portada", true),
            text("purposeEyebrow", "Etiqueta de propósito"),
            text("purposeTitle", "Título de propósito"),
            text("purposeIntro", "Introducción de propósito", true),
            text("missionTitle", "Título de misión"),
            text("missionText", "Texto de misión", true),
            text("visionTitle", "Título de visión"),
            text("visionText", "Texto de visión", true),
            {
              name: "pillars",
              label: "Pilares clave",
              type: "array",
              fields: [
                { name: "title", label: "Título", type: "text", required: true },
                { name: "text", label: "Descripción", type: "textarea", required: true },
              ],
            },
          ],
        },
        {
          label: "Antes y después",
          description:
            "Configura el comparador interactivo de resultados reales. Si no subes imágenes aquí, se mostrarán las fotografías predeterminadas del sitio.",
          fields: [
            text("compareEyebrow", "Texto superior"),
            text("compareTitle", "Título de la sección"),
            text("compareIntro", "Descripción", true),
            text("compareBeforeLabel", "Etiqueta «Antes»"),
            text("compareAfterLabel", "Etiqueta «Después»"),
            {
              name: "compareItems",
              label: "Comparativas",
              type: "array",
              fields: [
                { name: "tag", label: "Etiqueta", type: "text", required: true },
                { name: "title", label: "Título", type: "text", required: true },
                { name: "description", label: "Descripción", type: "textarea", required: true },
                { name: "beforeAlt", label: "Texto alternativo «Antes»", type: "text" },
                { name: "afterAlt", label: "Texto alternativo «Después»", type: "text" },
                { name: "beforeImage", label: "Imagen «Antes» (opcional)", type: "upload", relationTo: "media", admin: { components: { Field: "@/components/admin/VersionedImageField#VersionedImageField" } } },
                { name: "afterImage", label: "Imagen «Después» (opcional)", type: "upload", relationTo: "media", admin: { components: { Field: "@/components/admin/VersionedImageField#VersionedImageField" } } },
              ],
            },
          ],
        },
        {
          label: "Servicios y sectores",
          fields: [
            text("serviceTitle", "Título de servicios destacados"),
            text("sectorsTitle", "Título de sectores"),
            text("sectorsIntro", "Introducción de sectores", true),
            {
              name: "sectors",
              label: "Sectores que atendemos",
              type: "array",
              fields: [
                { name: "tag", label: "Etiqueta", type: "text", required: true },
                { name: "title", label: "Título", type: "text", required: true },
                { name: "description", label: "Descripción", type: "textarea", required: true },
              ],
            },
          ],
        },
        {
          label: "Diferenciales y trabajos",
          fields: [
            text("whyEyebrow", "Etiqueta «¿Por qué elegirnos?»"),
            text("whyTitle", "Título «¿Por qué elegirnos?»"),
            text("whyText", "Descripción «¿Por qué elegirnos?»", true),
            {
              name: "qualities",
              label: "Ventajas destacadas",
              type: "array",
              fields: [
                { name: "title", label: "Título", type: "text", required: true },
                { name: "text", label: "Descripción", type: "textarea", required: true },
              ],
            },
            text("projectText", "Descripción del bloque de trabajos realizados", true),
          ],
        },
        {
          label: "Testimonios y proceso",
          fields: [
            text("testimonialsTitle", "Título de testimonios"),
            text("testimonialsIntro", "Introducción de testimonios", true),
            {
              name: "testimonials",
              label: "Testimonios",
              type: "array",
              fields: [
                { name: "name", label: "Nombre", type: "text", required: true },
                { name: "role", label: "Cargo o tipo de cliente", type: "text", required: true },
                { name: "location", label: "Ciudad o cantón", type: "text", required: true },
                { name: "text", label: "Testimonio", type: "textarea", required: true },
                { name: "rating", label: "Valoración (1-5)", type: "number", min: 1, max: 5, defaultValue: 5 },
              ],
            },
            text("processEyebrow", "Etiqueta del proceso"),
            text("processTitle", "Título del proceso"),
            {
              name: "steps",
              label: "Pasos de trabajo",
              type: "array",
              fields: [
                { name: "title", label: "Paso", type: "text", required: true },
                { name: "text", label: "Descripción", type: "textarea", required: true },
              ],
            },
          ],
        },
        {
          label: "Cobertura, garantía y cotización",
          description: "El formulario de cotización se comparte con Contacto. Sus textos, campos y canal de envío se editan en Páginas → Contacto.",
          fields: [
            text("coverageTitle", "Título de cobertura"),
            text("coverageIntro", "Introducción de cobertura", true),
            {
              name: "cantons",
              label: "Cantones y regiones",
              type: "array",
              fields: [
                { name: "label", label: "Cantón o ciudad", type: "text", required: true },
              ],
            },
            text("guaranteeTitle", "Título de garantía"),
            text("guaranteeText", "Texto de garantía", true),
            text("quoteEyebrow", "Etiqueta de cotización"),
            text("quoteTitle", "Título de cotización"),
            text("quoteIntro", "Descripción de cotización", true),
            text("quoteBadge", "Insignia de respuesta rápida"),
            text("quoteNameLabel", "Etiqueta de nombre"),
            text("quoteNamePlaceholder", "Ejemplo de nombre"),
            text("quotePhoneLabel", "Etiqueta de teléfono"),
            text("quotePhonePlaceholder", "Ejemplo de teléfono"),
            text("quoteCantonLabel", "Etiqueta de cantón"),
            text("quoteCantonPlaceholder", "Ejemplo de cantón"),
            text("quoteServiceLabel", "Etiqueta de servicio"),
            text("quoteServicePlaceholder", "Opción inicial de servicio"),
            {
              name: "quoteServices",
              admin:{hidden:true},
              label: "Servicios del selector de cotización",
              type: "array",
              fields: [
                { name: "label", label: "Servicio", type: "text", required: true },
              ],
            },
            text("quoteMessageLabel", "Etiqueta de detalles"),
            text("quoteMessagePlaceholder", "Ejemplo de detalles"),
            text("quoteSubmitButton", "Texto del botón enviar"),
            text("quoteDisclaimer", "Aviso de privacidad", true),
            text("quoteWhatsAppPrompt", "Texto de enlace a WhatsApp"),
          ],
        },
      ],
    },
  ],
};
