"use client";

import {
  useDocumentInfo,
  useField,
  useForm,
  useFormFields,
  useUploadEdits,
} from "@payloadcms/ui";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import styles from "./media-framing-preview.module.css";
import { suggestMediaFocus } from "./suggestMediaFocus";
import type { FramingPresentation } from "@/lib/desktop-framing";
import LoginLogoImage from "./LoginLogoImage";

// Representative viewport sizes. Services uses additional height for parallax.
const frames = [
  { id: "category", label: "Tarjeta de categoría", width: 328, height: 160, bleed: 0 },
  { id: "desktop", label: "Portada de escritorio", width: 1440, height: 630, bleed: 0 },
  { id: "mobile", label: "Portada móvil", width: 390, height: 549, bleed: 72 },
  { id: "circle", label: "Imagen de servicio", width: 16, height: 9, bleed: 0 },
  { id: "login", label: "Logotipo del login", width: 1, height: 1, bleed: 0 },
] as const;

type Focus = { x: number; y: number };

function usePresentation(presentation: FramingPresentation) {
  const x = useField<number | null>({ path: `${presentation}FocalX` });
  const y = useField<number | null>({ path: `${presentation}FocalY` });
  const zoom = useField<number | null>({ path: `${presentation}Zoom` });
  return { x, y, zoom };
}

function clampFocus(value: number) {
  return Math.round(Math.max(0, Math.min(100, value)));
}

async function sampleImage(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo leer la imagen");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.75));
  if (!blob) throw new Error("No se pudo preparar la imagen");
  const formData = new FormData();
  formData.set("image", blob, "muestra.jpg");
  return formData;
}

export default function MediaFramingPreview() {
  const { data, hasSavePermission } = useDocumentInfo();
  const { disabled, setModified } = useForm();
  const { uploadEdits } = useUploadEdits();
  const presentations = {
    category: usePresentation("category"),
    desktop: usePresentation("desktop"),
    mobile: usePresentation("mobile"),
    circle: usePresentation("circle"),
    login: usePresentation("login"),
  };
  const [selected, setSelected] = useState<FramingPresentation>("category");
  const [desktopPreview, setDesktopPreview] = useState<"about" | "services">("about");
  const [mobilePreview, setMobilePreview] = useState<"about" | "services">("about");
  const [servicePreview, setServicePreview] = useState<"card" | "circle">("card");
  const file = useFormFields(([fields]) => fields.file?.value);
  const [localImage, setLocalImage] = useState<{ file: File; url: string }>();
  const [automatic, setAutomatic] = useState<{ source: string; pending: boolean; error?: string }>();
  const drag = useRef<{ id: number; origin: Focus; point: Focus; overflow: Focus; presentation: FramingPresentation } | null>(null);
  const activeSource = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!(file instanceof File)) return;
    const url = URL.createObjectURL(file);
    setLocalImage({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const previewUrl = file
    ? localImage && localImage.file === file ? localImage.url : undefined
    : typeof data?.url === "string" ? data.url : undefined;
  useEffect(() => {
    activeSource.current = previewUrl;
    drag.current = null;
    return () => { activeSource.current = undefined; };
  }, [previewUrl]);
  if (!previewUrl) return null;

  const point: Focus = {
    x: uploadEdits?.focalPoint?.x ?? data?.focalX ?? 50,
    y: uploadEdits?.focalPoint?.y ?? data?.focalY ?? 50,
  };
  const focusFor = (presentation: FramingPresentation) => ({ x: presentations[presentation].x.value ?? point.x, y: presentations[presentation].y.value ?? point.y });
  const zoomFor = (presentation: FramingPresentation) => presentations[presentation].zoom.value ?? 100;
  const autoState = automatic?.source === previewUrl ? automatic : undefined;
  const canEdit = !disabled && hasSavePermission && !autoState?.pending;

  function applyFocus(presentation: FramingPresentation, nextPoint: Focus) {
    presentations[presentation].x.setValue(nextPoint.x);
    presentations[presentation].y.setValue(nextPoint.y);
    setModified(true);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>, presentation: FramingPresentation) {
    setSelected(presentation);
    if (!canEdit || !event.isPrimary || event.button !== 0) return;
    const image = event.currentTarget.querySelector("img");
    if (!image?.naturalWidth) return;
    const width = image.clientWidth;
    const height = image.clientHeight;
    const scale = presentation === "login"
      ? Math.min(width / image.naturalWidth, height / image.naturalHeight)
      : Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const zoomFactor = zoomFor(presentation) / 100;
    drag.current = {
      id: event.pointerId,
      origin: { x: event.clientX, y: event.clientY },
      point: focusFor(presentation),
      presentation,
      overflow: {
        x: image.naturalWidth * scale * zoomFactor - width,
        y: image.naturalHeight * scale * zoomFactor - height,
      },
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveImage(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!canEdit || !gesture || gesture.id !== event.pointerId) return;
    const x = Math.abs(gesture.overflow.x) > 0.5
      ? clampFocus(gesture.point.x - (event.clientX - gesture.origin.x) * 100 / gesture.overflow.x)
      : gesture.point.x;
    const y = Math.abs(gesture.overflow.y) > 0.5
      ? clampFocus(gesture.point.y - (event.clientY - gesture.origin.y) * 100 / gesture.overflow.y)
      : gesture.point.y;
    const current = focusFor(gesture.presentation);
    if (x !== current.x || y !== current.y) {
      applyFocus(gesture.presentation, { x, y });
    }
  }

  async function focusAutomatically(source: string, presentation: FramingPresentation) {
    setAutomatic({ source, pending: true });
    try {
      const { focalX, focalY } = await suggestMediaFocus(await sampleImage(source));
      if (activeSource.current !== source) return;
      applyFocus(presentation, { x: clampFocus(focalX), y: clampFocus(focalY) });
      setAutomatic(undefined);
    } catch {
      if (activeSource.current === source) {
        setAutomatic({ source, pending: false, error: "No se pudo calcular el enfoque automático. Puedes ajustarlo manualmente." });
      }
    }
  }

  return (
    <fieldset className={styles.panel} disabled={disabled || !hasSavePermission}>
      <legend>Vista previa del recorte</legend>
      <p>Selecciona una presentación o arrastra su imagen. Los ajustes se guardan por separado.</p>
      <fieldset className={styles.desktopControls}>
        <legend>{frames.find((frame) => frame.id === selected)?.label}</legend>
        {selected === "desktop" && <label>
          Vista previa
          <select value={desktopPreview} onChange={(event) => setDesktopPreview(event.currentTarget.value as "about" | "services")}>
            <option value="about">Nuestra empresa</option>
            <option value="services">Servicios</option>
          </select>
        </label>}
        {selected === "mobile" && <label>
          Vista previa
          <select value={mobilePreview} onChange={(event) => setMobilePreview(event.currentTarget.value as "about" | "services")}>
            <option value="about">Nuestra empresa</option>
            <option value="services">Servicios</option>
          </select>
        </label>}
        {selected === "circle" && <label>
          Vista previa
          <select value={servicePreview} onChange={(event) => setServicePreview(event.currentTarget.value as "card" | "circle")}>
            <option value="card">Tarjeta de servicio</option>
            <option value="circle">Círculo de servicio</option>
          </select>
        </label>}
        {selected === "login" && <p>El recorte circular se comparte con los iconos de las pestañas y el encabezado del administrador.</p>}
        <div className={styles.actions}>
          <button className={styles.automatic} type="button" disabled={!canEdit}
            onClick={() => void focusAutomatically(previewUrl, selected)}>
            {autoState?.pending ? "Calculando enfoque…" : "Enfoque automático"}
          </button>
        <button
          className={styles.automatic}
          type="button"
          disabled={!canEdit}
          onClick={() => {
            presentations[selected].x.setValue(null);
            presentations[selected].y.setValue(null);
            presentations[selected].zoom.setValue(null);
            setModified(true);
          }}
        >Usar enfoque general</button>
        </div>
        {autoState?.error && <p role="status">{autoState.error}</p>}
        <div className={styles.controls}>
          {(["x", "y"] as const).map((axis) => (
            <label key={axis}>
              {axis === "x" ? "Enfoque horizontal" : "Enfoque vertical"} <output>{focusFor(selected)[axis]}%</output>
              <input type="range" min={0} max={100} disabled={!canEdit} value={focusFor(selected)[axis]}
                onChange={(event) => applyFocus(selected, { ...focusFor(selected), [axis]: Number(event.currentTarget.value) })} />
            </label>
          ))}
          <label>
            Zoom <output>{zoomFor(selected)}%</output>
            <input type="range" min={selected === "login" ? 50 : 100} max={selected === "login" ? 200 : 180} step={5} disabled={!canEdit} value={zoomFor(selected)}
              onChange={(event) => { presentations[selected].zoom.setValue(Number(event.currentTarget.value)); setModified(true); }} />
          </label>
        </div>
      </fieldset>
      <div className={styles.frames}>
        {frames.map(({ id, label, width, height: normalHeight, bleed: normalBleed }) => {
          const circle = id === "circle" && servicePreview === "circle";
          const height = id === "desktop" && desktopPreview === "services" ? 603 : normalHeight;
          const bleed = id === "desktop" && desktopPreview === "services" ? 72 : id === "mobile" && mobilePreview === "about" ? 0 : normalBleed;
          const focus = focusFor(id);
          const position = `${focus.x}% ${focus.y}%`;
          return (
            <figure key={id} data-selected={selected === id}>
              <figcaption><button type="button" className={styles.frameSelect} aria-pressed={selected === id} onClick={() => setSelected(id)}>{label}</button></figcaption>
              {id === "login" ? (
                <div className={styles.loginPreview} onClick={() => setSelected(id)}>
                  <div className={styles.loginCard}>
                    <div className={styles.loginCrest} data-draggable={canEdit ? "true" : undefined}
                      onPointerDown={(event) => startDrag(event, id)} onPointerMove={moveImage}
                      onLostPointerCapture={() => { drag.current = null; }}>
                      <LoginLogoImage src={previewUrl} alt="" framing={{ ...focus, zoom: zoomFor(id) }} />
                    </div>
                    <strong>¡Bienvenido!</strong>
                    <span>Correo electrónico</span>
                    <span>Contraseña</span>
                    <small>INICIAR SESIÓN</small>
                  </div>
                  <div className={styles.brandPreviews}>
                    <span className={styles.faviconPreview}><LoginLogoImage src={previewUrl} alt="Vista previa del icono de pestaña" framing={{ ...focus, zoom: zoomFor(id) }} /></span>
                    <span className={styles.adminIconPreview}><LoginLogoImage src={previewUrl} alt="Vista previa del encabezado del administrador" framing={{ ...focus, zoom: zoomFor(id) }} /></span>
                  </div>
                </div>
              ) : (
              <div
                className={styles.frame}
                data-circle={circle || undefined}
                data-draggable={canEdit ? "true" : undefined}
                onPointerDown={(event) => startDrag(event, id)}
                onPointerMove={moveImage}
                onLostPointerCapture={() => { drag.current = null; }}
                style={{ aspectRatio: circle ? 1 : width / height }}
              >
                <img
                  alt=""
                  draggable={false}
                  src={previewUrl}
                  style={{
                    objectPosition: position,
                    transformOrigin: position,
                    scale: zoomFor(id) / 100,
                    top: `${(-bleed / height) * 100}%`,
                    height: `${((height + 2 * bleed) / height) * 100}%`,
                  }}
                />
              </div>
              )}
            </figure>
          );
        })}
      </div>
    </fieldset>
  );
}
