"use client";
import PublicImage from "@/components/layout/PublicImage";

import SiteIcon from "@/components/ui/SiteIcon";
import { useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { VideoEmbed } from "@/lib/video-embed";
import { portfolioCopy } from "./copy";
import ProjectVideo from "./ProjectVideo";
import VideoProviderIcon from "./VideoProviderIcon";

type Photo = { src: string; alt: string };
type CarouselVideo = VideoEmbed & { id: string | number; title: string };
type Slide = { kind: "photo"; photo: Photo } | { kind: "video"; video: CarouselVideo };

export default function ProjectGallery({
  photos,
  videos = [],
  title,
  locale,
  openLabel,
}: {
  photos: Photo[];
  videos?: CarouselVideo[];
  title: string;
  locale: Locale;
  openLabel?: string;
}) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = portfolioCopy[locale];
  const slides: Slide[] = [
    ...videos.map((video) => ({ kind: "video" as const, video })),
    ...photos.map((photo) => ({ kind: "photo" as const, photo })),
  ];
  const index = Math.min(selected, Math.max(0, slides.length - 1));
  const slide = slides[index];
  if (!slide) return null;

  function movePhoto(direction: number) {
    const photoSlides = slides.flatMap((item, slideIndex) => item.kind === "photo" ? [slideIndex] : []);
    if (photoSlides.length < 2) return;
    const currentPhoto = photoSlides.indexOf(index);
    const nextPhoto = (Math.max(0, currentPhoto) + direction + photoSlides.length) % photoSlides.length;
    setSelected(photoSlides[nextPhoto]);
  }

  return (
    <div className="project-gallery" role="group" aria-label={`${t.gallery} · ${title}`}>
      <div className="project-gallery__stage" aria-live="polite">
        {slide.kind === "video" ? (
          <ProjectVideo video={slide.video} title={slide.video.title} locale={locale} />
        ) : (
          <button
            type="button"
            className="project-gallery__open"
            onClick={() => dialog.current?.showModal()}
            aria-label={`${openLabel || t.openPhoto} · ${title}`}
          >
            <PublicImage variant="gallery" sizes="(max-width: 760px) 94vw, 55vw" src={slide.photo.src} alt={slide.photo.alt} loading="lazy" width={900} height={650} />
            <span className="project-gallery__enlarge" aria-hidden="true">{openLabel || t.openPhoto} <SiteIcon name="arrow-up-right" /></span>
          </button>
        )}
      </div>

      {slides.length > 1 && (
        <div className="project-gallery__carousel-controls">
          <div className="project-gallery__thumbnails" role="group" aria-label={t.gallery}>
            {slides.map((item, slideIndex) => (
              <button
                key={item.kind === "photo" ? `photo-${item.photo.src}` : `video-${item.video.id}`}
                type="button"
                aria-label={item.kind === "photo" ? `${t.choosePhoto} ${slideIndex + 1}` : `${t.watchVideo}: ${item.video.title}`}
                aria-pressed={index === slideIndex}
                onClick={() => setSelected(slideIndex)}
              >
                {item.kind === "photo" ? (
                  <PublicImage variant="thumbnail" src={item.photo.src} alt="" loading="lazy" width={88} height={66} />
                ) : (
                  <span className="project-gallery__video-thumb">
                    {item.video.thumbnail ? <img src={item.video.thumbnail} alt="" loading="lazy" width={88} height={66} /> : <VideoProviderIcon provider={item.video.provider} />}
                    <span aria-hidden="true"><SiteIcon name="play" /></span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {slide.kind === "photo" && (
        <dialog ref={dialog} className="project-gallery__dialog" aria-label={`${t.gallery} · ${title}`} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={(event) => {
          if (event.key === "ArrowLeft") { event.preventDefault(); movePhoto(-1); }
          if (event.key === "ArrowRight") { event.preventDefault(); movePhoto(1); }
        }}>
          <div className="project-gallery__modal">
            <button type="button" className="project-gallery__close" onClick={() => dialog.current?.close()} aria-label={t.close}><SiteIcon name="close" /></button>
            <PublicImage variant="hero" sizes="(max-width: 760px) 94vw, 90vw" fetchPriority="auto" src={slide.photo.src} alt={slide.photo.alt} width={1200} height={900} loading="lazy" />
            <div className="project-gallery__controls">
              <button type="button" disabled={photos.length < 2} aria-label={t.previous} onClick={() => movePhoto(-1)}>←</button>
              <p aria-live="polite">{photos.findIndex((photo) => photo.src === slide.photo.src) + 1} / {photos.length}{slide.photo.alt && <span>{slide.photo.alt}</span>}</p>
              <button type="button" disabled={photos.length < 2} aria-label={t.next} onClick={() => movePhoto(1)}>→</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
