"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { portfolioCopy } from "./copy";

type Photo = { src: string; alt: string };

export default function ProjectGallery({
  photos,
  title,
  locale,
  openLabel,
}: {
  photos: Photo[];
  title: string;
  locale: Locale;
  openLabel?: string;
}) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = portfolioCopy[locale];
  const openText = openLabel || t.openPhoto;
  const photo = photos[selected];
  if (!photo) return null;

  function move(direction: number) {
    setSelected((current) => (current + direction + photos.length) % photos.length);
  }

  return (
    <div className="project-gallery">
      <button type="button" className="project-gallery__open" onClick={() => dialog.current?.showModal()} aria-label={`${openText} · ${title}`}>
        <img src={photo.src} alt={photo.alt} loading="lazy" width={900} height={650} />
        <span className="project-gallery__enlarge" aria-hidden="true">{openText} <SiteIcon name="arrow-up-right" /></span>
      </button>
      {photos.length > 1 && (
        <div className="project-gallery__thumbnails" role="group" aria-label={t.gallery}>
          {photos.map((image, index) => (
            <button key={image.src} type="button" aria-label={`${t.choosePhoto} ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <img src={image.src} alt="" loading="lazy" width={88} height={66} />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} className="project-gallery__dialog" aria-label={`${t.gallery} · ${title}`} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={(event) => {
        if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
      }}>
        <div className="project-gallery__modal">
          <button type="button" className="project-gallery__close" onClick={() => dialog.current?.close()} aria-label={t.close}><SiteIcon name="close" /></button>
          <img src={photo.src} alt={photo.alt} width={1200} height={900} />
          <div className="project-gallery__controls">
            <button type="button" disabled={photos.length < 2} aria-label={t.previous} onClick={() => move(-1)}><SiteIcon name="arrow-left" /></button>
            <p aria-live="polite">{selected + 1} / {photos.length}{photo.alt && <span>{photo.alt}</span>}</p>
            <button type="button" disabled={photos.length < 2} aria-label={t.next} onClick={() => move(1)}><SiteIcon name="arrow-right" /></button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
