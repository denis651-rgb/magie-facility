"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import InlineVisualText from "@/components/visual-editor/InlineVisualText";
import PageControl from "@/components/visual-editor/PageControl";
import { usePageVisual } from "@/components/visual-editor/PageVisualContext";
import "./service-card-editor.css";

type CardText = { title: string; summary: string };

export default function ServiceCardText({
  id, title, summary, children, titleClassName,
}: {
  id: number;
  title: string;
  summary?: string | null;
  children: ReactNode;
  titleClassName?: string;
}) {
  const editor = usePageVisual();
  const [original, setOriginal] = useState<CardText>();
  const [draft, setDraft] = useState<CardText>();
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const textGroup = useRef<HTMLDivElement>(null);
  const focusField = useRef<keyof CardText | null>(null);
  const locale = editor?.locale ?? "es";
  const endpoint = `/api/services/${id}?draft=true&locale=${locale}&fallback-locale=none&depth=0`;

  useEffect(() => {
    const field = focusField.current;
    if (!draft || working || !field) return;
    focusField.current = null;
    textGroup.current?.querySelector<HTMLElement>(`[data-visual-field="${field}"]`)?.focus();
  }, [draft, working]);

  if (!editor?.editable) return children;

  async function start(field: keyof CardText) {
    if (working) return;
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const latest = await response.json();
      const values = { title: latest.title ?? title, summary: latest.summary ?? "" };
      focusField.current = field;
      setOriginal(values);
      setDraft(values);
    } catch {
      setMessage("No se pudo abrir el servicio. Vuelve a intentarlo.");
    } finally {
      setWorking(false);
    }
  }

  async function save() {
    if (!draft || !original || working) return;
    const changes: Partial<CardText> = {};
    if (draft.title.trim() !== original.title) changes.title = draft.title.trim();
    if (draft.summary !== original.summary) changes.summary = draft.summary;
    if (!Object.keys(changes).length) return;
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!response.ok) throw new Error();
      const { doc } = await response.json();
      const values = { title: doc.title ?? draft.title.trim(), summary: doc.summary ?? draft.summary };
      setOriginal(values);
      setDraft(values);
      setMessage("Borrador del servicio guardado. Abre la ficha para publicarlo.");
    } catch {
      setMessage("No se pudo guardar el borrador. Vuelve a intentarlo.");
    } finally {
      setWorking(false);
    }
  }

  const changed = draft && (draft.title.trim() !== original?.title || draft.summary !== original?.summary);
  function change(path: string, value: string) {
    if (working || (path !== "title" && path !== "summary")) return;
    setDraft(current => current && { ...current, [path]: value });
    setMessage("");
  }

  return (
    <div ref={textGroup} className="service-card-editor" aria-busy={working}>
      {draft ? (
        <>
          <InlineVisualText as="h3" className={titleClassName} path="title" label="Título del servicio"
            value={draft.title} editable={!working} onChange={change} />
          <InlineVisualText as="p" className="record-text" path="summary" label="Resumen del servicio"
            value={draft.summary} editable={!working} onChange={change} />
          <div className="service-card-editor__actions">
            <button type="button" className="record-edit-control" disabled={!changed || !draft.title.trim() || working}
              onClick={() => void save()}>{working ? "Guardando…" : "Guardar borrador"}</button>
            <button type="button" className="record-edit-control" disabled={working}
              onClick={() => { setDraft(undefined); setMessage(""); }}>{changed ? "Cancelar" : "Cerrar edición"}</button>
          </div>
        </>
      ) : (
        <>
          <h3 className={titleClassName}>
            <button type="button" className="service-card-editor__text" disabled={working}
              onClick={() => void start("title")}>{original?.title ?? title}</button>
          </h3>
          <p className="record-text">
            <button type="button" className="service-card-editor__text" disabled={working}
              onClick={() => void start("summary")}>{(original?.summary ?? summary) || "Escribe un resumen"}</button>
          </p>
          {working && <p className="service-card-editor__status" role="status">Cargando texto…</p>}
        </>
      )}
      {message && <p className="service-card-editor__status" role="status">{message}</p>}
      <PageControl collection="services" id={id} label="Abrir ficha del servicio" />
    </div>
  );
}
