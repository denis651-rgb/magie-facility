"use client";
import { useLayoutEffect, useRef } from "react";
import PublicImage from "@/components/layout/PublicImage";
type Props = {
  introTitle?: string | null;
  introText?: string | null;
  approachTitle?: string | null;
  approachText?: string | null;
  photo?: { src: string; alt: string; focalX?: number | null; focalY?: number | null };
};
export default function ServicesPresentation({
  introTitle,
  introText,
  approachTitle,
  approachText,
  photo,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const targets = element.querySelectorAll<HTMLElement>(
      ".services-presentation__block",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    const disable = () => {
      if (preference.matches) {
        observer.disconnect();
        element.classList.remove("has-motion");
      }
    };
    element.classList.add("has-motion");
    targets.forEach((target) => observer.observe(target));
    preference.addEventListener("change", disable);
    return () => {
      observer.disconnect();
      element.classList.remove("has-motion");
      preference.removeEventListener("change", disable);
    };
  }, []);
  return (
    <div className={`service-copy services-presentation${photo ? " services-presentation--with-photo" : ""}`} ref={root}>
      {photo && (
        <PublicImage
          className="services-presentation__photo"
          src={photo.src}
          alt={photo.alt}
          sizes="auto, (max-width: 720px) 90vw, 40vw"
          style={{ objectPosition: `${photo.focalX ?? 50}% ${photo.focalY ?? 50}%` }}
        />
      )}
      <div className="services-presentation__copy">
        {(introTitle || introText) && (
          <div className="services-presentation__block">
            {introTitle && <h2>{introTitle}</h2>}
            {introText && <p>{introText}</p>}
          </div>
        )}
        {(approachTitle || approachText) && (
          <div className="services-presentation__block">
            {approachTitle && <h2>{approachTitle}</h2>}
            {approachText && <p>{approachText}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
