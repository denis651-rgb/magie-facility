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

// Representative viewport sizes. Services uses additional height for parallax.
const frames = [
  { label: "Tarjeta de categoría", width: 328, height: 160, bleed: 0, desktop: false },
  { label: "Portada de escritorio", width: 1440, height: 630, bleed: 0, desktop: true },
  { label: "Portada móvil", width: 390, height: 549, bleed: 72, desktop: false },
  { label: "Círculo de servicio", width: 1, height: 1, bleed: 0, desktop: false },
];

type Focus = { x: number; y: number };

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
  const { updateUploadEdits, uploadEdits } = useUploadEdits();
  const desktopX = useField<number | null>({ path: "desktopFocalX" });
  const desktopY = useField<number | null>({ path: "desktopFocalY" });
  const zoom = useField<number | null>({ path: "desktopZoom" });
  const [desktopPreview, setDesktopPreview] = useState<"about" | "services">("about");
  const file = useFormFields(([fields]) => fields.file?.value);
  const [localImage, setLocalImage] = useState<{ file: File; url: string }>();
  const [automatic, setAutomatic] = useState<{ source: string; pending: boolean; error?: string }>();
  const drag = useRef<{ id: number; origin: Focus; point: Focus; overflow: Focus; desktop: boolean } | null>(null);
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
  const desktopPoint = { x: desktopX.value ?? point.x, y: desktopY.value ?? point.y };
  const desktopZoom = zoom.value ?? 100;
  const autoState = automatic?.source === previewUrl ? automatic : undefined;
  const canEdit = !disabled && hasSavePermission && !autoState?.pending;

  function applyFocus(nextPoint: Focus) {
    updateUploadEdits({ focalPoint: nextPoint });
    setModified(true);
  }

  function applyDesktopFocus(nextPoint: Focus) {
    desktopX.setValue(nextPoint.x);
    desktopY.setValue(nextPoint.y);
    setModified(true);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>, desktop: boolean) {
    if (!canEdit || !event.isPrimary || event.button !== 0) return;
    const image = event.currentTarget.querySelector("img");
    if (!image?.naturalWidth) return;
    const width = image.clientWidth;
    const height = image.clientHeight;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const zoomFactor = desktop ? desktopZoom / 100 : 1;
    drag.current = {
      id: event.pointerId,
      origin: { x: event.clientX, y: event.clientY },
      point: desktop ? desktopPoint : point,
      desktop,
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
    const x = gesture.overflow.x > 0.5
      ? clampFocus(gesture.point.x - (event.clientX - gesture.origin.x) * 100 / gesture.overflow.x)
      : gesture.point.x;
    const y = gesture.overflow.y > 0.5
      ? clampFocus(gesture.point.y - (event.clientY - gesture.origin.y) * 100 / gesture.overflow.y)
      : gesture.point.y;
    const current = gesture.desktop ? desktopPoint : point;
    if (x !== current.x || y !== current.y) {
      if (gesture.desktop) applyDesktopFocus({ x, y });
      else applyFocus({ x, y });
    }
  }

  async function focusAutomatically(source: string) {
    setAutomatic({ source, pending: true });
    try {
      const { focalX, focalY } = await suggestMediaFocus(await sampleImage(source));
      if (activeSource.current !== source) return;
      applyFocus({ x: clampFocus(focalX), y: clampFocus(focalY) });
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
      <p>Arrastra la imagen dentro de un marco para ajustar el enfoque. La portada de escritorio se puede ajustar por separado.</p>
      <button
        className={styles.automatic}
        disabled={!canEdit}
        onClick={() => void focusAutomatically(previewUrl)}
        type="button"
      >
        {autoState?.pending ? "Calculando enfoque…" : "Enfoque automático"}
      </button>
      {autoState?.error && <p role="status">{autoState.error}</p>}
      <div className={styles.controls}>
        {(["x", "y"] as const).map((axis) => (
          <label key={axis}>
            {axis === "x" ? "Enfoque horizontal" : "Enfoque vertical"}{" "}
            <output>{Math.round(point[axis])}%</output>
            <input
              disabled={!canEdit}
              type="range"
              min={0}
              max={100}
              value={point[axis]}
              onChange={(event) => {
                applyFocus({ ...point, [axis]: Number(event.currentTarget.value) });
              }}
            />
          </label>
        ))}
      </div>
      <fieldset className={styles.desktopControls}>
        <legend>Portada de escritorio</legend>
        <label>
          Vista previa
          <select value={desktopPreview} onChange={(event) => setDesktopPreview(event.currentTarget.value as "about" | "services")}>
            <option value="about">Nuestra empresa</option>
            <option value="services">Servicios</option>
          </select>
        </label>
        <button
          className={styles.automatic}
          type="button"
          disabled={!canEdit}
          onClick={() => {
            desktopX.setValue(null);
            desktopY.setValue(null);
            zoom.setValue(null);
            setModified(true);
          }}
        >Usar enfoque general</button>
        <div className={styles.controls}>
          {(["x", "y"] as const).map((axis) => (
            <label key={axis}>
              {axis === "x" ? "Horizontal (escritorio)" : "Vertical (escritorio)"} <output>{desktopPoint[axis]}%</output>
              <input type="range" min={0} max={100} disabled={!canEdit} value={desktopPoint[axis]}
                onChange={(event) => applyDesktopFocus({ ...desktopPoint, [axis]: Number(event.currentTarget.value) })} />
            </label>
          ))}
          <label>
            Zoom (escritorio) <output>{desktopZoom}%</output>
            <input type="range" min={100} max={180} step={5} disabled={!canEdit} value={desktopZoom}
              onChange={(event) => { zoom.setValue(Number(event.currentTarget.value)); setModified(true); }} />
          </label>
        </div>
      </fieldset>
      <div className={styles.frames}>
        {frames.map(({ label, width, height: normalHeight, bleed: normalBleed, desktop }) => {
          const height = desktop && desktopPreview === "services" ? 603 : normalHeight;
          const bleed = desktop && desktopPreview === "services" ? 72 : normalBleed;
          const focus = desktop ? desktopPoint : point;
          const position = `${focus.x}% ${focus.y}%`;
          return (
            <figure key={label}>
              <figcaption>{label}</figcaption>
              <div
                className={styles.frame}
                data-draggable={canEdit ? "true" : undefined}
                onPointerDown={(event) => startDrag(event, desktop)}
                onPointerMove={moveImage}
                onLostPointerCapture={() => { drag.current = null; }}
                style={{ aspectRatio: width / height }}
              >
                <img
                  alt=""
                  draggable={false}
                  src={previewUrl}
                  style={{
                    objectPosition: position,
                    transformOrigin: position,
                    scale: desktop ? desktopZoom / 100 : 1,
                    top: `${(-bleed / height) * 100}%`,
                    height: `${((height + 2 * bleed) / height) * 100}%`,
                  }}
                />
              </div>
            </figure>
          );
        })}
      </div>
    </fieldset>
  );
}
