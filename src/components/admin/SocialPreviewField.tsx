"use client";
import { useEffect, useState } from "react";
import { FieldPathContext, useDocumentInfo, useField, useFormFields, useLocale } from "@payloadcms/ui";
import { VersionedImageField } from "./VersionedImageField";
import { isLocale } from "@/i18n/config";
import { shareCopy, type ShareDesign } from "@/lib/share-copy";
import "./social-preview.css";

export default function SocialPreviewField() {
  const { id, collectionSlug } = useDocumentInfo();
  const code = useLocale()?.code || "es";
  const locale = isLocale(code) ? code : "es";
  const service = collectionSlug === "services";
  const pageDesign = useFormFields(([fields]) => fields.pageDesign?.value);
  const design = (service ? "service" : pageDesign || "standard") as ShareDesign;
  const title = useFormFields(([fields]) => fields.title?.value);
  const seoTitle = useFormFields(([fields]) => fields.seoTitle?.value);
  const seoDescription = useFormFields(([fields]) => fields.seoDescription?.value);
  const summary = useFormFields(([fields]) => fields.summary?.value);
  const media = useFormFields(([fields]) => fields[service ? "coverImage" : "heroImage"]?.value);
  const mediaId = typeof media === "object" && media && "id" in media ? media.id : media;
  const text = shareCopy(locale, design, { title, seoTitle, seoDescription, summary });
  const params = new URLSearchParams({ preview: "1", locale, design, title: text.title, media: typeof mediaId === "number" || typeof mediaId === "string" ? String(mediaId) : "" });
  const source = `/media/social/${service ? "service" : "page"}/${id || 0}?${params}`;
  const [preview, setPreview] = useState(source);
  useEffect(() => {
    const timeout = window.setTimeout(() => setPreview(source), 350);
    return () => window.clearTimeout(timeout);
  }, [source]);
  return (
    <section className="magie-social-preview" aria-label="Vista previa del enlace compartido">
      <h3>Vista previa en redes sociales</h3>
      <p>El título y la descripción de arriba se usan también al compartir el enlace. La imagen utiliza la portada del contenido y el logotipo de Datos de la empresa. Publica los cambios para actualizar la vista previa pública.</p>
      <div className="magie-social-preview__card">
        <img src={preview} alt="Imagen de vista previa del enlace" width={1200} height={630} />
        <div className="magie-social-preview__copy"><strong>{text.title}</strong><span>{text.description}</span></div>
      </div>
      <p className="magie-social-preview__counts">{text.title.length}/60 caracteres · {text.description.length}/150 caracteres</p>
    </section>
  );
}

export function SocialPreviewEditor({ readOnly, onClose }: { readOnly?: boolean; onClose: () => void }) {
  const { collectionSlug } = useDocumentInfo();
  const service = collectionSlug === "services";
  const mediaPath = service ? "coverImage" : "heroImage";
  const title = useField<string>({ path: "seoTitle" });
  const description = useField<string>({ path: "seoDescription" });
  return (
    <section className="why-visual-image-panel magie-social-editor" aria-label="Editar vista previa de redes sociales">
      <div>
        <h3>Vista previa de redes sociales</h3>
        <button type="button" className="why-visual-panel-close" onClick={onClose} aria-label="Cerrar vista previa"><span aria-hidden="true">×</span></button>
      </div>
      <label htmlFor="social-share-title">Título del enlace</label>
      <input id="social-share-title" value={title.value || ""} onChange={event => title.setValue(event.target.value)} disabled={readOnly} maxLength={60} placeholder="Usar título automático" />
      <label htmlFor="social-share-description">Descripción del enlace</label>
      <textarea id="social-share-description" value={description.value || ""} onChange={event => description.setValue(event.target.value)} disabled={readOnly} maxLength={150} placeholder="Usar descripción automática" rows={3} />
      <FieldPathContext value={mediaPath}>
        <VersionedImageField path={mediaPath} schemaPath={`${collectionSlug}.${mediaPath}`} readOnly={readOnly} field={{ name: mediaPath, type: "upload", relationTo: "media", label: "Fotografía de portada para compartir" }} />
      </FieldPathContext>
      <SocialPreviewField />
    </section>
  );
}
