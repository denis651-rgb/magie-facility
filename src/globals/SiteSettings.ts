import { commitTransaction, initTransaction, killTransaction, type GlobalConfig } from "payload";

import { administratorOnly } from "../access/roles";
import { organizeBrandMedia } from "../hooks/organizeEditorialImages";
import { normalizePageTypography, typographyControls, typographyDefault, typographyMax, typographyMin, type PageTypography } from "../lib/site-typography";
import { serializeGlobalUploadChange, uploadWriteTransaction } from "../lib/upload-lifecycle";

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
  endpoints: [{
    path: "/page-typography", method: "post", handler: async (req) => {
      if (!administratorOnly({ req })) return Response.json({ error: "Inicia sesión como administrador." }, { status: 403 });
      const body = await req.json?.().catch(() => null);
      const id = Number(body?.pageId);
      const values = normalizePageTypography(body?.typography);
      if (!Number.isSafeInteger(id) || id < 1 || (body?.typography !== null && !values)) {
        return Response.json({ error: "Selecciona una página y tamaños válidos." }, { status: 400 });
      }
      const page = await req.payload.findByID({ collection: "pages", id, depth: 0, draft: true, overrideAccess: false, req, disableErrors: true });
      if (!page) return Response.json({ error: "No se encontró la página." }, { status: 404 });
      await initTransaction(req);
      try {
        await uploadWriteTransaction(req);
        const { pageTypography } = await req.payload.findGlobal({ slug: "site-settings", req, depth: 0, overrideAccess: true, select: { pageTypography: true } });
        const overrides: Record<string, PageTypography> = pageTypography && typeof pageTypography === "object" && !Array.isArray(pageTypography)
          ? { ...pageTypography } as Record<string, PageTypography> : {};
        if (values) overrides[String(id)] = values;
        else delete overrides[String(id)];
        await req.payload.updateGlobal({ slug: "site-settings", req, overrideAccess: true, data: { pageTypography: overrides } });
        await commitTransaction(req);
        return Response.json({ typography: values ?? null });
      } catch (error) {
        await killTransaction(req);
        req.payload.logger.error(error);
        return Response.json({ error: "No se pudo guardar la tipografía de la página." }, { status: 500 });
      }
    },
  }],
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
          "Ícono de reserva para la pestaña del navegador cuando no hay un logotipo seleccionado en Datos de la empresa.",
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
    { name: "pageTypography", type: "json", admin: { hidden: true }, access: { update: () => false } },
  ],
};
