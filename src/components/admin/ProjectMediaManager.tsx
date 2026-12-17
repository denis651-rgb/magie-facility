"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useField, useLocale } from "@payloadcms/ui";
import VideoProviderIcon from "@/components/portfolio/VideoProviderIcon";
import { videoEmbed } from "@/lib/video-embed";
import styles from "./project-media-manager.module.css";

type Section = "gallery" | "externalMedia";

type MediaDoc = {
  id: number;
  alt?: string | null;
  url?: string | null;
  thumbnailURL?: string | null;
};

type ExternalDoc = {
  id: number;
  title: string;
  url: string;
};

type Status = { tone: "info" | "success" | "error"; text: string };

type PayloadResult<T> = {
  doc?: T;
  errors?: Array<{ message?: string }>;
};

const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function toIDs(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const ids = value
    .map((item) =>
      typeof item === "object" && item !== null
        ? Number((item as { id?: number }).id)
        : Number(item),
    )
    .filter((id) => Number.isSafeInteger(id) && id > 0);
  return [...new Set(ids)];
}

function moved<T>(values: T[], from: number, to: number) {
  const next = [...values];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function errorText(result: PayloadResult<unknown> | null, fallback: string) {
  return result?.errors?.[0]?.message || fallback;
}

export default function ProjectMediaManager({
  section,
  onClose,
  readOnly,
}: {
  section: Section;
  onClose: () => void;
  readOnly?: boolean;
}) {
  const [tab, setTab] = useState<Section>(section);
  const gallery = useField<unknown>({ path: "gallery" });
  const external = useField<unknown>({ path: "externalMedia" });
  const titleField = useField<string>({ path: "title" });
  const locale = useLocale()?.code || "es";
  const panel = useRef<HTMLElement>(null);
  const loadedMedia = useRef(new Set<number>());
  const loadedExternal = useRef(new Set<number>());
  const drag = useRef<{ section: Section; index: number } | null>(null);
  const [mediaDocs, setMediaDocs] = useState<Record<number, MediaDoc>>({});
  const [externalDocs, setExternalDocs] = useState<Record<number, ExternalDoc>>(
    {},
  );
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [status, setStatus] = useState<Status>();
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");

  const galleryIDs = useMemo(() => toIDs(gallery.value), [gallery.value]);
  const externalIDs = useMemo(() => toIDs(external.value), [external.value]);
  const galleryKey = galleryIDs.join(",");
  const externalKey = externalIDs.join(",");
  const projectTitle = (titleField.value || "Trabajo realizado").trim();
  const preview = useMemo(() => videoEmbed(url.trim()), [url]);
  const locked = Boolean(readOnly);

  useEffect(() => {
    setTab(section);
    panel.current?.focus();
  }, [section]);

  useEffect(() => {
    const missing = galleryIDs.filter((id) => !loadedMedia.current.has(id));
    if (!missing.length) return;
    const abort = new AbortController();
    void Promise.all(
      missing.map(async (id) => {
        const response = await fetch(
          `/api/media/${id}?depth=0&locale=${locale}`,
          { signal: abort.signal },
        );
        if (!response.ok) return;
        const doc = (await response.json()) as MediaDoc;
        loadedMedia.current.add(id);
        return [id, doc] as const;
      }),
    )
      .then((entries) => {
        if (abort.signal.aborted) return;
        const found = entries.filter((entry) => entry !== undefined);
        if (found.length)
          setMediaDocs((current) => ({
            ...current,
            ...Object.fromEntries(found),
          }));
      })
      .catch(() => {});
    return () => abort.abort();
  }, [galleryKey, locale]);

  useEffect(() => {
    const missing = externalIDs.filter(
      (id) => !loadedExternal.current.has(id),
    );
    if (!missing.length) return;
    const abort = new AbortController();
    void Promise.all(
      missing.map(async (id) => {
        const response = await fetch(`/api/external-media/${id}?depth=0`, {
          signal: abort.signal,
        });
        if (!response.ok) return;
        const doc = (await response.json()) as ExternalDoc;
        loadedExternal.current.add(id);
        return [id, doc] as const;
      }),
    )
      .then((entries) => {
        if (abort.signal.aborted) return;
        const found = entries.filter((entry) => entry !== undefined);
        if (found.length)
          setExternalDocs((current) => ({
            ...current,
            ...Object.fromEntries(found),
          }));
      })
      .catch(() => {});
    return () => abort.abort();
  }, [externalKey]);

  async function addFiles(files: FileList | File[]) {
    if (locked || busy) return;
    const list = [...files];
    const images = list.filter((file) => imageTypes.includes(file.type));
    if (!images.length) {
      setStatus({
        tone: "error",
        text: "Elige fotos en formato JPG, PNG, WebP o AVIF.",
      });
      return;
    }
    setBusy(true);
    setStatus({
      tone: "info",
      text: `Subiendo ${images.length} foto${images.length === 1 ? "" : "s"}…`,
    });
    const uploaded: MediaDoc[] = [];
    try {
      for (const file of images) {
        const form = new FormData();
        form.set("file", file);
        form.set(
          "_payload",
          JSON.stringify({
            alt: `${projectTitle}: ${file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")}`,
            keepInLibrary: false,
          }),
        );
        const response = await fetch(`/api/media?locale=${locale}`, {
          method: "POST",
          body: form,
        });
        const result = (await response
          .json()
          .catch(() => null)) as PayloadResult<MediaDoc> | null;
        if (!response.ok)
          throw new Error(errorText(result, `No se pudo subir ${file.name}.`));
        const doc = (result?.doc ?? result) as MediaDoc;
        if (!doc?.id) throw new Error(`No se pudo subir ${file.name}.`);
        loadedMedia.current.add(doc.id);
        uploaded.push(doc);
      }
      gallery.setValue([...galleryIDs, ...uploaded.map((doc) => doc.id)]);
      setMediaDocs((current) => ({
        ...current,
        ...Object.fromEntries(uploaded.map((doc) => [doc.id, doc])),
      }));
      setStatus({
        tone: "success",
        text: `${uploaded.length} foto${uploaded.length === 1 ? " añadida" : "s añadidas"}. Guarda la ficha para terminar.`,
      });
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "No se pudieron subir las fotos.",
      });
    } finally {
      setBusy(false);
    }
  }

  function movePhoto(index: number, direction: number) {
    const target = index + direction;
    if (locked || target < 0 || target >= galleryIDs.length) return;
    gallery.setValue(moved(galleryIDs, index, target));
    setStatus({
      tone: "info",
      text: "Orden actualizado. Guarda la ficha para terminar.",
    });
  }

  function removePhoto(index: number) {
    if (locked) return;
    gallery.setValue(galleryIDs.filter((_, position) => position !== index));
    setStatus({
      tone: "info",
      text: "Foto quitada del trabajo. Guarda la ficha para terminar.",
    });
  }

  async function addVideo() {
    if (locked || busy) return;
    if (!preview) {
      setStatus({
        tone: "error",
        text: "Pega un enlace HTTPS de YouTube, Vimeo, Facebook, Instagram o TikTok.",
      });
      return;
    }
    if (externalIDs.some((id) => externalDocs[id]?.url === preview.url)) {
      setStatus({
        tone: "error",
        text: "Ese video ya está añadido a este trabajo.",
      });
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/external-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: name.trim() || projectTitle,
          url: preview.url,
        }),
      });
      const result = (await response
        .json()
        .catch(() => null)) as PayloadResult<ExternalDoc> | null;
      if (!response.ok)
        throw new Error(errorText(result, "No se pudo añadir el video."));
      const doc = (result?.doc ?? result) as ExternalDoc;
      if (!doc?.id) throw new Error("No se pudo añadir el video.");
      loadedExternal.current.add(doc.id);
      external.setValue([...externalIDs, doc.id]);
      setExternalDocs((current) => ({ ...current, [doc.id]: doc }));
      setUrl("");
      setName("");
      setStatus({
        tone: "success",
        text: "Video añadido. Guarda la ficha para terminar.",
      });
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "No se pudo añadir el video.",
      });
    } finally {
      setBusy(false);
    }
  }

  function moveVideo(index: number, direction: number) {
    const target = index + direction;
    if (locked || target < 0 || target >= externalIDs.length) return;
    external.setValue(moved(externalIDs, index, target));
    setStatus({
      tone: "info",
      text: "Orden actualizado. Guarda la ficha para terminar.",
    });
  }

  function removeVideo(index: number) {
    if (locked) return;
    external.setValue(
      externalIDs.filter((_, position) => position !== index),
    );
    setStatus({
      tone: "info",
      text: "Video quitado del trabajo. El enlace sigue en la biblioteca.",
    });
  }

  async function saveName(id: number) {
    if (locked) return;
    const doc = externalDocs[id];
    if (!doc) return;
    const next = (drafts[id] ?? doc.title).trim();
    if (!next || next === doc.title) {
      setDrafts((current) => {
        const copy = { ...current };
        delete copy[id];
        return copy;
      });
      return;
    }
    try {
      const response = await fetch(`/api/external-media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: next }),
      });
      const result = (await response
        .json()
        .catch(() => null)) as PayloadResult<ExternalDoc> | null;
      if (!response.ok)
        throw new Error(errorText(result, "No se pudo guardar el nombre."));
      const updated = (result?.doc ?? result) as ExternalDoc;
      setExternalDocs((current) => ({
        ...current,
        [id]: { ...doc, ...updated, title: next },
      }));
      setDrafts((current) => {
        const copy = { ...current };
        delete copy[id];
        return copy;
      });
      setStatus({ tone: "success", text: "Nombre del video actualizado." });
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "No se pudo guardar el nombre.",
      });
    }
  }

  function handleDrop(target: Section, index: number) {
    const from = drag.current;
    drag.current = null;
    if (!from || from.section !== target || from.index === index) return;
    if (target === "gallery")
      gallery.setValue(moved(galleryIDs, from.index, index));
    else external.setValue(moved(externalIDs, from.index, index));
    setStatus({
      tone: "info",
      text: "Orden actualizado. Guarda la ficha para terminar.",
    });
  }

  const counts = {
    gallery: galleryIDs.length,
    externalMedia: externalIDs.length,
  };

  return (
    <section
      ref={panel}
      className={styles.panel}
      aria-label="Fotos y videos del trabajo"
      tabIndex={-1}
    >
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Fotos y videos</span>
          <h3>Contenido visual del trabajo</h3>
          <p>
            Añade fotos y videos, cambia su orden o quita lo que no quieras.
            Los videos aparecen antes que las fotos.
          </p>
        </div>
        <button className={styles.close} type="button" onClick={onClose}>
          Volver a la vista
        </button>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Tipo de contenido">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "gallery"}
          className={styles.tab}
          onClick={() => setTab("gallery")}
        >
          <span aria-hidden="true">📷</span> Fotos
          <span className={styles.count}>{counts.gallery}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "externalMedia"}
          className={styles.tab}
          onClick={() => setTab("externalMedia")}
        >
          <span aria-hidden="true">▶</span> Videos y enlaces
          <span className={styles.count}>{counts.externalMedia}</span>
        </button>
      </div>

      {status && (
        <p
          className={styles.status}
          data-tone={status.tone}
          role={status.tone === "error" ? "alert" : "status"}
        >
          {status.text}
        </p>
      )}

      {tab === "gallery" ? (
        <div className={styles.body}>
          <p className={styles.help}>
            Sube las fotos del trabajo. La primera foto es la que más se ve.
            Arrastra una foto o usa las flechas para ordenarlas.
          </p>

          <label
            className={styles.dropzone}
            data-dragging={dragging || undefined}
            data-disabled={locked || busy || undefined}
            onDragOver={(event) => {
              if (locked || busy) return;
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (locked || busy) return;
              void addFiles(event.dataTransfer.files);
            }}
          >
            <input
              className={styles.fileInput}
              type="file"
              accept={imageTypes.join(",")}
              multiple
              disabled={locked || busy}
              onChange={(event) => {
                if (event.currentTarget.files)
                  void addFiles(event.currentTarget.files);
                event.currentTarget.value = "";
              }}
            />
            <strong>
              {busy ? "Subiendo fotos…" : "Haz clic o arrastra fotos aquí"}
            </strong>
            <span>JPG, PNG, WebP o AVIF. Puedes elegir varias a la vez.</span>
          </label>

          {galleryIDs.length ? (
            <ul className={styles.photoGrid}>
              {galleryIDs.map((id, index) => {
                const doc = mediaDocs[id];
                return (
                  <li
                    key={id}
                    className={styles.photoCard}
                    draggable={!locked}
                    onDragStart={() => {
                      drag.current = { section: "gallery", index };
                    }}
                    onDragOver={(event) => {
                      if (drag.current?.section === "gallery")
                        event.preventDefault();
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      handleDrop("gallery", index);
                    }}
                  >
                    <span className={styles.photoFrame}>
                      {doc?.thumbnailURL || doc?.url ? (
                        <img
                          src={doc.thumbnailURL || doc.url || undefined}
                          alt=""
                          draggable={false}
                          loading="lazy"
                        />
                      ) : (
                        <span className={styles.photoLoading}>
                          {Number.isSafeInteger(id) ? "…" : "?"}
                        </span>
                      )}
                      <span className={styles.photoIndex}>{index + 1}</span>
                      {index === 0 && (
                        <span className={styles.firstBadge}>Primera</span>
                      )}
                    </span>
                    <span className={styles.cardActions}>
                      <button
                        type="button"
                        aria-label={`Mover la foto ${index + 1} antes`}
                        title="Mover antes"
                        disabled={locked || index === 0}
                        onClick={() => movePhoto(index, -1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={`Mover la foto ${index + 1} después`}
                        title="Mover después"
                        disabled={locked || index === galleryIDs.length - 1}
                        onClick={() => movePhoto(index, 1)}
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className={styles.remove}
                        disabled={locked}
                        onClick={() => removePhoto(index)}
                      >
                        Quitar
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={styles.empty}>
              Todavía no hay fotos. Añade la primera para que este trabajo se
              vea en la web.
            </p>
          )}
        </div>
      ) : (
        <div className={styles.body}>
          <p className={styles.help}>
            Pega el enlace del video o de la publicación. YouTube y Vimeo se
            reproducen dentro de la web; Facebook, Instagram y TikTok se abren
            en una pestaña nueva.
          </p>

          <div className={styles.videoForm}>
            <label>
              Enlace del video
              <input
                type="url"
                inputMode="url"
                placeholder="https://www.youtube.com/watch?v=…"
                value={url}
                disabled={locked || busy}
                onChange={(event) => setUrl(event.currentTarget.value)}
              />
            </label>
            <label>
              Nombre para reconocerlo
              <input
                type="text"
                placeholder="Ej.: Limpieza de oficinas en Madrid"
                value={name}
                disabled={locked || busy}
                onChange={(event) => setName(event.currentTarget.value)}
              />
            </label>
            <button
              type="button"
              className={styles.addButton}
              disabled={locked || busy || !preview}
              onClick={() => void addVideo()}
            >
              Añadir video
            </button>
          </div>

          {preview && (
            <p className={styles.detected}>
              <span data-provider={preview.provider}>
                <VideoProviderIcon provider={preview.provider} />{" "}
                {preview.label}
              </span>{" "}
              {preview.embeddable
                ? "· se reproduce dentro de la web"
                : "· se abrirá en una pestaña nueva"}
            </p>
          )}

          {externalIDs.length ? (
            <ul className={styles.videoList}>
              {externalIDs.map((id, index) => {
                const doc = externalDocs[id];
                const embed = doc ? videoEmbed(doc.url) : undefined;
                return (
                  <li
                    key={id}
                    className={styles.videoCard}
                    draggable={!locked}
                    onDragStart={() => {
                      drag.current = { section: "externalMedia", index };
                    }}
                    onDragOver={(event) => {
                      if (drag.current?.section === "externalMedia")
                        event.preventDefault();
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      handleDrop("externalMedia", index);
                    }}
                  >
                    <a
                      className={styles.videoPreview}
                      data-provider={embed?.provider || "link"}
                      href={doc?.url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {embed?.thumbnail ? (
                        <img src={embed.thumbnail} alt="" loading="lazy" />
                      ) : (
                        <span className={styles.videoFallback}>
                          <VideoProviderIcon
                            provider={embed?.provider || "link"}
                          />
                        </span>
                      )}
                      <span className={styles.videoBadge}>
                        <VideoProviderIcon
                          provider={embed?.provider || "link"}
                        />
                        {embed?.label || "Enlace"}
                      </span>
                      <span className={styles.videoOpen} aria-hidden="true">
                        Abrir ↗
                      </span>
                    </a>
                    <div className={styles.videoFields}>
                      <label>
                        Nombre del video
                        <input
                          type="text"
                          value={drafts[id] ?? doc?.title ?? ""}
                          disabled={locked || !doc}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [id]: event.currentTarget.value,
                            }))
                          }
                          onBlur={() => void saveName(id)}
                        />
                      </label>
                      <span className={styles.cardActions}>
                        <button
                          type="button"
                          aria-label={`Mover el video ${index + 1} antes`}
                          title="Mover antes"
                          disabled={locked || index === 0}
                          onClick={() => moveVideo(index, -1)}
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label={`Mover el video ${index + 1} después`}
                          title="Mover después"
                          disabled={
                            locked || index === externalIDs.length - 1
                          }
                          onClick={() => moveVideo(index, 1)}
                        >
                          →
                        </button>
                        <button
                          type="button"
                          className={styles.remove}
                          disabled={locked}
                          onClick={() => removeVideo(index)}
                        >
                          Quitar
                        </button>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={styles.empty}>
              Todavía no hay videos. Pega un enlace de YouTube, Vimeo,
              Facebook, Instagram o TikTok.
            </p>
          )}
        </div>
      )}

      <p className={styles.footnote}>
        Los cambios de esta ventana se guardan al pulsar{" "}
        <strong>Guardar borrador</strong> o <strong>Publicar cambios</strong>{" "}
        arriba. Los videos aparecen antes que las fotos en la web.
      </p>
    </section>
  );
}
