"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import {
  normalizeSiteTypography, normalizePageTypography, pageTypographyFor, pageTypographyControls,
  pageTypographySelector, pageTypographyStyle, pageTypographyVariables,
  typographyDefault, typographyMax, typographyMin, typographyStyle, typographyStyleId,
  type PageTypography, type SiteTypography,
} from "@/lib/site-typography";

const endpoint = "/api/globals/site-settings";
const sameSizes = (a: PageTypography, b: PageTypography) => pageTypographyControls.every(({ name }) => a[name] === b[name]);

function TypographySlider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label>
      <span>{label}</span>
      <output aria-hidden="true">{value} %</output>
      <input type="range" min={typographyMin} max={typographyMax} value={value}
        aria-label={label} aria-valuetext={`${value} por ciento`}
        onChange={event => onChange(event.currentTarget.valueAsNumber)} />
    </label>
  );
}

export default function SiteTypographyPanel({ iframe, pageId, onClose }: {
  iframe: RefObject<HTMLIFrameElement | null>; pageId: number; onClose: () => void;
}) {
  const titleId = useId();
  const [scope, setScope] = useState<"site" | "page">("site");
  const [savedSite, setSavedSite] = useState<SiteTypography>();
  const [draftSite, setDraftSite] = useState<SiteTypography>();
  const [savedPage, setSavedPage] = useState<PageTypography | null>(null);
  const [draftPage, setDraftPage] = useState<PageTypography | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const values = scope === "site" ? draftSite : draftPage ?? savedSite;
  const changed = scope === "site"
    ? Boolean(draftSite && savedSite && !sameSizes(draftSite, savedSite))
    : Boolean(draftPage !== null ? !savedPage || !sameSizes(draftPage, savedPage) : savedPage);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        const site = normalizeSiteTypography(data.typography);
        const page = pageTypographyFor(data.pageTypography, pageId) ?? null;
        setSavedSite(site); setDraftSite(site);
        setSavedPage(page); setDraftPage(page);
        setScope(page ? "page" : "site");
      } catch {
        if (!controller.signal.aborted) setMessage("No se pudo cargar la tipografía.");
      }
    }
    void load();
    return () => controller.abort();
  }, [loadAttempt, pageId]);

  useEffect(() => {
    const frame = iframe.current;
    if (!frame || !savedSite || !values) return;
    let previewStyle: HTMLStyleElement | undefined;
    function applyPreview() {
      const doc = frame?.contentDocument;
      if (!doc?.getElementById(typographyStyleId) || !values) return;
      previewStyle?.remove();
      previewStyle = doc.createElement("style");
      previewStyle.textContent = scope === "site" && draftSite
        ? typographyStyle(draftSite) + pageTypographyStyle(values)
        : pageTypographyStyle(values);
      doc.head.append(previewStyle);
    }
    applyPreview();
    frame.addEventListener("load", applyPreview);
    return () => { frame.removeEventListener("load", applyPreview); previewStyle?.remove(); };
  }, [iframe, scope, draftSite, savedSite, values]);

  function updateSize(name: keyof PageTypography, value: number) {
    if (!values) return;
    if (scope === "site") setDraftSite(current => current && { ...current, [name]: value });
    else setDraftPage({ ...values, [name]: value });
    setMessage("");
  }

  async function save() {
    if (!draftSite || !savedSite || saving) return;
    setSaving(true); setMessage("");
    try {
      if (scope === "site") {
        const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ typography: draftSite }) });
        if (!response.ok) throw new Error();
        const { result } = await response.json();
        const site = normalizeSiteTypography(result?.typography ?? draftSite);
        const style = iframe.current?.contentDocument?.getElementById(typographyStyleId);
        if (style) style.textContent = typographyStyle(site);
        setSavedSite(site); setDraftSite(site);
        setMessage("Tamaños generales guardados.");
      } else {
        const response = await fetch(`${endpoint}/page-typography`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pageId, typography: draftPage }) });
        if (!response.ok) throw new Error();
        const result = await response.json();
        const page = normalizePageTypography(result.typography) ?? null;
        const content = iframe.current?.contentDocument?.querySelector<HTMLElement>(pageTypographySelector);
        if (content) {
          for (const { name } of pageTypographyControls) content.style.removeProperty(`--magie-type-${name}`);
          if (page) for (const [name, value] of Object.entries(pageTypographyVariables(page))) content.style.setProperty(name, String(value));
        }
        setSavedPage(page); setDraftPage(page);
        setMessage(page ? "Tamaños de esta página guardados." : "Esta página usa los tamaños generales.");
      }
    } catch { setMessage("No se pudo guardar la tipografía. Vuelve a intentarlo."); }
    finally { setSaving(false); }
  }

  return (
    <section className="why-visual-image-panel site-typography-panel" aria-labelledby={titleId}>
      <div><h3 id={titleId}>Tipografía</h3><button type="button" className="why-visual-panel-close" aria-label="Cerrar tipografía" title="Cerrar tipografía" disabled={saving} onClick={onClose}>×</button></div>
      {values ? <>
        <fieldset className="site-typography-panel__general" disabled={saving}>
          <legend className="site-typography-panel__legend">Aplicar a</legend>
          <div className="site-typography-panel__presets">
            <button type="button" aria-pressed={scope === "site"} onClick={() => {setScope("site"); setMessage("");}}>Todo el sitio</button>
            <button type="button" aria-pressed={scope === "page"} onClick={() => {setScope("page"); setMessage("");}}>Solo esta página</button>
          </div>
          <p>{scope === "site" ? "Los ajustes propios de cada página conservan prioridad." : draftPage ? "Ajustes propios de esta página." : "Esta página usa los tamaños generales."} Se aplica a los cuatro idiomas.</p>
          {pageTypographyControls.map(({ name, label }) => <TypographySlider key={name} label={label} value={values[name]} onChange={value => updateSize(name, value)} />)}
        </fieldset>
        <div className="site-typography-panel__actions">
          <button type="button" className="site-typography-panel__save" disabled={!changed || saving} onClick={() => void save()}>{saving ? "Guardando…" : "Guardar tipografía"}</button>
          {scope === "page" ? <button type="button" disabled={!draftPage || saving} onClick={() => {setDraftPage(null); setMessage("");}}>Usar tamaños del sitio</button> :
            <button type="button" disabled={saving || pageTypographyControls.every(({ name }) => values[name] === typographyDefault)} onClick={() => {setDraftSite(current => current && { ...current, headings: typographyDefault, subheadings: typographyDefault, body: typographyDefault });setMessage("");}}>Restablecer al 100 %</button>}
        </div>
      </> : message ? <button type="button" onClick={() => {setMessage("");setLoadAttempt(loadAttempt + 1);}}>Reintentar</button> : <p role="status">Cargando tamaños…</p>}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
