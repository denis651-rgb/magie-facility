import type { Field } from "payload";

const text = (name: string, label: string, multiline = false): Field =>
  multiline
    ? { name, label, type: "textarea", localized: true }
    : { name, label, type: "text", localized: true };

export const whyChooseUsFields: Field = {
  name: "whyChooseUs",
  label: "Contenido de ¿Por qué elegirnos?",
  type: "group",
  admin: { condition: (data) => data.pageDesign === "why-choose-us" },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Presentación",
          description:
            "Edita los textos y la fotografía del banner en esta pestaña.",
          fields: [
            text("eyebrow", "Texto pequeño sobre el título"),
            text("headline", "Título del banner"),
            text("intro", "Presentación breve", true),
            text("buttonLabel", "Texto del botón de presupuesto"),
            {
              name: "bannerImageControl",
              type: "ui",
              admin: {
                components: {
                  Field: "@/components/admin/BannerImageField#BannerImageField",
                },
              },
            },
          ],
        },
        {
          label: "Beneficios",
          description:
            "Añade y ordena razones concretas para elegir MAGIE. Publica únicamente afirmaciones que la empresa pueda respaldar.",
          fields: [
            text("benefitsTitle", "Título de beneficios"),
            text("benefitsIntro", "Introducción de beneficios", true),
            {
              name: "benefits",
              label: "Beneficios",
              type: "array",
              localized: true,
              maxRows: 6,
              labels: { singular: "Beneficio", plural: "Beneficios" },
              fields: [
                {
                  name: "title",
                  label: "Título",
                  type: "text",
                  required: true,
                },
                {
                  name: "description",
                  label: "Descripción",
                  type: "textarea",
                  required: true,
                },
                {
                  name: "icon",
                  label: "Icono",
                  type: "select",
                  defaultValue: "calidad",
                  options: [
                    { label: "Insignia de calidad", value: "calidad" },
                    { label: "Lupa con destello", value: "seguridad" },
                    { label: "Documento verificado", value: "responsabilidad" },
                    { label: "Calendario con reloj", value: "puntualidad" },
                    { label: "Conversación", value: "compromiso" },
                    { label: "Casa con ajustes", value: "mission" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Cómo trabajamos",
          fields: [
            text("processTitle", "Título del proceso"),
            text("processIntro", "Introducción del proceso", true),
            {
              name: "steps",
              label: "Pasos del servicio",
              type: "array",
              localized: true,
              maxRows: 4,
              labels: { singular: "Paso", plural: "Pasos" },
              fields: [
                {
                  name: "title",
                  label: "Título",
                  type: "text",
                  required: true,
                },
                {
                  name: "description",
                  label: "Descripción",
                  type: "textarea",
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: "Compromisos y cierre",
          fields: [
            text("commitmentsTitle", "Título de compromisos"),
            text("commitmentsIntro", "Explicación de compromisos", true),
            {
              name: "commitments",
              label: "Compromisos",
              type: "array",
              localized: true,
              maxRows: 4,
              fields: [
                { name: "text", label: "Texto", type: "text", required: true },
              ],
            },
            text("ctaTitle", "Título de contacto final"),
            text("ctaDescription", "Descripción de contacto final", true),
            {
              name: "reviewed",
              label: "Contenido revisado por la empresa",
              type: "checkbox",
              localized: true,
              defaultValue: false,
              admin: {
                description:
                  "Mientras esté desmarcado, la página identifica estos textos como propuesta pendiente de validación.",
              },
            },
          ],
        },
      ],
    },
  ],
};
