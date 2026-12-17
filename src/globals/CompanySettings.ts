import type { GlobalConfig } from "payload";
import { organizeBrandMedia } from "../hooks/organizeEditorialImages";

import { administratorOnly } from "../access/roles";
import {companyGoogleMaps} from '../hooks/companyGoogleMaps';
import {resolveGoogleMapsLink} from '../lib/resolve-google-maps';
import { serializeGlobalUploadChange } from "../lib/upload-lifecycle";

export const CompanySettings: GlobalConfig = {
  slug: "company-settings",
  label: "Datos de la empresa",
  admin: { hideAPIURL: true, group: "Configuración" },
  access: { read: administratorOnly, update: administratorOnly },
  hooks: {
    beforeValidate: [companyGoogleMaps],
    beforeChange: [serializeGlobalUploadChange],
    afterChange: [organizeBrandMedia],
  },
  endpoints: [{path: '/resolve-map', method: 'post', handler: async (req) => {
    if (!administratorOnly({req})) return Response.json({error: 'Inicia sesión como administrador.'}, {status: 403});
    try {
      const origin = req.headers.get('origin');
      if (origin && new URL(origin).host !== req.headers.get('host')) return Response.json({error: 'Solicitud no permitida.'}, {status: 403});
      const body = await req.json?.();
      if (typeof body?.url !== 'string') return Response.json({error: 'Pega el enlace de Google Maps.'}, {status: 400});
      return Response.json(await resolveGoogleMapsLink(body.url), {headers: {'Cache-Control': 'no-store'}});
    } catch (error) {
      return Response.json({error: error instanceof Error ? error.message : 'No pudimos leer el enlace.'}, {status: 400});
    }
  }}],
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Identidad",
          description: "Información básica de MAGIE.",
          fields: [
            {
              name: "tradeName",
              label: "Nombre comercial",
              type: "text",
              required: true,
            },
            { name: "legalName", label: "Razón social", type: "text" },
            {
              name: "logo",
              label: "Logotipo",
              type: "upload",
              relationTo: "media",
            },
            {
              name: "about",
              label: "Presentación",
              type: "textarea",
              localized: true,
            },
          ],
        },
        {
          label: "Redes sociales",
          description:
            "Añade el nombre de cada red y la dirección completa del perfil.",
          fields: [
            {
              name: "socialLinks",
              label: "Redes sociales",
              type: "array",
              fields: [
                {
                  name: "platform",
                  label: "Red social",
                  type: "text",
                  required: true,
                },
                {
                  name: "handle",
                  label: "Nombre de usuario o perfil (opcional)",
                  type: "text",
                  maxLength: 120,
                  admin: { placeholder: "@tu-empresa" },
                },
                {
                  name: "url",
                  label: "Enlace directo",
                  type: "text",
                  required: true,
                  admin: {
                    placeholder: "https://www.instagram.com/tu-empresa/",
                  },
                  validate: (value: unknown) => {
                    try {
                      if (
                        typeof value === "string" &&
                        /^https?:\/\//i.test(value) &&
                        new URL(value).hostname
                      )
                        return true;
                    } catch {
                      // Invalid URL.
                    }
                    return "Introduce un enlace completo que empiece por https:// o http://.";
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Contacto",
          description: "Datos de contacto y ubicación de la empresa.",
          fields: [
            { name: "phone", label: "Teléfono", type: "text" },
            { name: "whatsapp", label: "WhatsApp", type: "text" },
            { name: "email", label: "Correo electrónico", type: "email" },
            {name: 'googleMapsUrl', label: 'Ubicación en Google Maps', type: 'text', maxLength: 2048,
              admin: {components: {Field: '@/components/admin/GoogleMapsField'}}},
            {name: 'googleMapsQuery', type: 'text', admin: {hidden: true}},
            {name: 'googleMapsResolvedUrl', type: 'text', admin: {hidden: true}},
            {name: 'googleMapsAddressMode', type: 'select', defaultValue: 'address', options: [{label: 'Mostrar dirección', value: 'address'}, {label: 'Mostrar solo el mapa', value: 'map-only'}], admin: {hidden: true}},
            {name: 'googleMapsAddressReviewedFor', type: 'text', admin: {hidden: true}},
            { name: "address", label: "Dirección", type: "text", admin: {description: 'Texto que se muestra debajo del mapa. Puedes corregirlo sin mover el punto seleccionado.'} },
            { name: "postalCode", label: "Código postal", type: "text" },
            { name: "city", label: "Ciudad", type: "text" },
            {
              name: "country",
              label: "País",
              type: "text",
              defaultValue: "Suiza",
            },
          ],
        },
      ],
    },
  ],
};
