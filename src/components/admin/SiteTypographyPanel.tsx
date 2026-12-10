"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import {
  normalizeSiteTypography,
  typographyControls,
  typographyDefault,
  typographyMax,
  typographyMin,
  typographyStyle,
  typographyStyleId,
  type SiteTypography,
} from "@/lib/site-typography";

const endpoint = "/api/globals/site-settings";

export default function SiteTypographyPanel({
  iframe, onClose,
}: {
  iframe: RefObject<HTMLIFrameElement | null>;
  onClose: () => void;
}) {
  const titleId = useId();
  const [saved, setSaved] = useState<SiteTypography>();
  const [draft, setDraft] = useState<SiteTypography>();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const changed = draft && saved && typographyControls.some(({ name }) => draft[name] !== saved[name]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        const values = normalizeSiteTypography(data.typography);
        setSaved(values);
        setDraft(values);
      } catch {
        if (!controller.signal.aborted) setMessage("No se pudo cargar la configuración de tipografía.");
      }
    }
    void load();
    return () => controller.abort();
  }, [loadAttempt]);

  useEffect(() => {
    const frame = iframe.current;
    if (!frame || !draft) return;
    let previewStyle: HTMLStyleElement | undefined;
    function applyPreview() {
      const doc = frame?.contentDocument;
      if (!doc?.getElementById(typographyStyleId) || !draft) return;
      previewStyle?.remove();
      previewStyle = doc.createElement("style");
      previewStyle.textContent = typographyStyle(draft);
      doc.head.append(previewStyle);
    }
    applyPreview();
    frame.addEventListener("load", applyPreview);
    return () => {
      frame.removeEventListener("load", applyPreview);
      previewStyle?.remove();
    };
  }, [iframe, draft]);

  async function save() {
    if (!draft || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ typography: draft }),
      });
      if (!response.ok) throw new Error();
      const { result } = await response.json();
      const values = normalizeSiteTypography(result?.typography ?? draft);
      const frameStyle = iframe.current?.contentDocument?.getElementById(typographyStyleId);
      if (frameStyle) frameStyle.textContent = typographyStyle(values);
      setSaved(values);
      setDraft(values);
      setMessage("Tipografía guardada en todo el sitio.");
    } catch {
      setMessage("No se pudo guardar la tipografía. Vuelve a intentarlo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="why-visual-image-panel site-typography-panel" aria-labelledby={titleId}>
      <div>
        <h3 id={titleId}>Tipografía del sitio</h3>
        <button type="button" disabled={saving} onClick={onClose}>{changed ? "Cancelar" : "Cerrar"}</button>
      </div>
      <p>Prueba los tamaños en la página de abajo. Al guardar se aplican a todo el sitio en los cuatro idiomas.</p>
      {draft ? (
        <>
          <fieldset disabled={saving}>
            <legend className="site-typography-panel__legend">Tamaños de letra</legend>
            {typographyControls.map(({ name, label }) => (
              <label key={name}>
                <span>{label}</span>
                <output aria-hidden="true">{draft[name]} %</output>
                <input type="range" min={typographyMin} max={typographyMax} value={draft[name]}
                  aria-label={label}
                  aria-valuetext={`${draft[name]} por ciento`}
                  onChange={event => {
                    setDraft({ ...draft, [name]: event.currentTarget.valueAsNumber });
                    setMessage("");
                  }} />
              </label>
            ))}
          </fieldset>
          <div className="site-typography-panel__actions">
            <button type="button" className="site-typography-panel__save" disabled={!changed || saving} onClick={() => void save()}>
              {saving ? "Guardando…" : "Guardar tipografía"}
            </button>
            <button type="button" disabled={saving || typographyControls.every(({ name }) => draft[name] === typographyDefault)}
              onClick={() => { setDraft(normalizeSiteTypography(null)); setMessage(""); }}>Restablecer al 100 %</button>
          </div>
        </>
      ) : message ? (
        <button type="button" onClick={() => { setMessage(""); setLoadAttempt(loadAttempt + 1); }}>Reintentar</button>
      ) : <p role="status">Cargando tamaños…</p>}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
