"use client";

import { useState } from "react";
import styles from "./media-storage-panel.module.css";

type ImageRow = { id: number; filename: string; filesize: number; kept: boolean; areas: string[] };
type Report = { disk: { total: number; free: number } | null; mediaBytes: number; imageBytes: number; count: number; unused: ImageRow[]; recoverableBytes: number; duplicates: ImageRow[][]; cleanupEnabled: boolean };

function size(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function ImageList({ images }: { images: ImageRow[] }) {
  return <ul className={styles.images}>{images.map(image => <li key={image.id}>
    <a href={`/admin/collections/media/${image.id}`}>{image.filename}</a>
    <span>{size(image.filesize)} · {image.areas.length ? image.areas.join(", ") : image.kept ? "Sin uso · conservada" : "Sin uso · limpieza programada"}</span>
  </li>)}</ul>;
}

export default function MediaStoragePanel() {
  const [open, setOpen] = useState(false);
  const [report, setReport] = useState<Report>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function refresh() {
    setLoading(true); setError(false);
    try {
      const response = await fetch("/api/media/storage-report", { cache: "no-store" });
      if (!response.ok) throw new Error();
      setReport(await response.json());
    } catch { setError(true); }
    finally { setLoading(false); }
  }

  const percent = report?.disk ? Math.round(100 * (1 - report.disk.free / report.disk.total)) : 0;
  return <section className={styles.panel}>
    <div className={styles.header}>
      <div><h2>Gestión de almacenamiento</h2><p>Imágenes optimizadas automáticamente y detección de archivos duplicados.</p></div>
      <button type="button" aria-expanded={open} onClick={() => { setOpen(!open); if (!open) void refresh(); }}>{open ? "×" : "Ver almacenamiento"}</button>
    </div>
    {open && <div className={styles.content}>
      {loading && <p role="status">Calculando almacenamiento…</p>}
      {error && <p role="alert">No se pudo consultar el almacenamiento. <button type="button" onClick={() => void refresh()}>Reintentar</button></p>}
      {report && <>
        <div className={styles.metrics}>
          <div><span>Imágenes registradas</span><strong>{report.count}</strong><small>{size(report.imageBytes)}</small></div>
          <div><span>Archivos multimedia</span><strong>{size(report.mediaBytes)}</strong><small>Enlaces físicos contados una sola vez</small></div>
          <div><span>Sin referencias</span><strong>{report.unused.length}</strong><small>Hasta {size(report.recoverableBytes)} recuperables</small></div>
          <div><span>Grupos duplicados</span><strong>{report.duplicates.length}</strong><small>Contenido idéntico</small></div>
        </div>
        {report.disk && <div className={styles.disk}>
          <div><strong>Disco del servidor</strong><span>{size(report.disk.free)} libres de {size(report.disk.total)} · {percent}% ocupado</span></div>
          <progress className={percent >= 85 ? styles.danger : percent >= 70 ? styles.warning : undefined} value={Math.max(0, Math.min(100, percent))} max={100} />
          {percent >= 70 && <p role="alert">{percent >= 95 ? "Disco casi lleno." : percent >= 85 ? "Espacio disponible bajo." : "El disco supera el 70 % de ocupación."}</p>}
        </div>}
        <details><summary>Imágenes sin referencias ({report.unused.length})</summary>
          <p>Abre una imagen y desmarca «Conservar en la biblioteca» para que se retire tras 48 horas sin uso. {report.cleanupEnabled ? "La limpieza automática está activa." : "La limpieza automática está desactivada en este entorno."}</p>
          {report.unused.length ? <ImageList images={report.unused} /> : <p>Todas las imágenes están referenciadas.</p>}
        </details>
        <details><summary>Duplicados ({report.duplicates.length} grupos)</summary>
          <p>Reutiliza un archivo existente. Los archivos vinculados a páginas, servicios o versiones están protegidos.</p>
          {report.duplicates.length ? report.duplicates.map(group => <ImageList key={group[0].id} images={group} />) : <p>No se encontraron archivos idénticos.</p>}
        </details>
        <button type="button" disabled={loading} onClick={() => void refresh()}>Actualizar datos</button>
      </>}
    </div>}
  </section>;
}
