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
  const index=Math.min(selected,Math.max(0,photos.length-1));
  const photo = photos[index];
  if (!photo) return null;

  function move(direction: number) {
    setSelected((current) => (Math.min(current,photos.length-1) + direction + photos.length) % photos.length);
  }

  return (
    <div className="project-gallery">
      <button type="button" className="project-gallery__open" onClick={() => dialog.current?.showModal()} aria-label={`${openText} · ${title}`}>
        <img src={photo.src} alt={photo.alt} loading="lazy" width={900} height={650} />
        <span className="project-gallery__enlarge" aria-hidden="true">{openText} <SiteIcon name="arrow-up-right" /></span>
      </button>
      {photos.length > 1 && (
        <div className="project-gallery__thumbnails" role="group" aria-label={t.gallery}>
          {photos.map((image, photoIndex) => (
            <button key={image.src} type="button" aria-label={`${t.choosePhoto} ${photoIndex + 1}`} aria-pressed={index === photoIndex} onClick={() => setSelected(photoIndex)}>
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
            <button type="button" disabled={photos.length < 2} aria-label={t.previous} onClick={() => move(-1)}>←</button>
            <p aria-live="polite">{index + 1} / {photos.length}{photo.alt && <span>{photo.alt}</span>}</p>
            <button type="button" disabled={photos.length < 2} aria-label={t.next} onClick={() => move(1)}>→</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
