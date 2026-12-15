"use client";
import PageText from "@/components/visual-editor/PageText";
import {usePageVisual} from "@/components/visual-editor/PageVisualContext";
import { useLayoutEffect, useRef } from "react";
import PageHeroImage from "@/components/visual-editor/PageHeroImage";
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
  const editor=usePageVisual();
  const showPhoto = Boolean(photo || editor?.editable || editor?.page.servicesContent?.presentationImage);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || editor || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const targets = element.querySelectorAll<HTMLElement>(
      ".services-presentation__block, .services-presentation__media",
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
  }, [Boolean(editor)]);
  return (
    <div className={`service-copy services-presentation${showPhoto ? " services-presentation--with-photo" : ""}`} ref={root}>
      {showPhoto && <div className="services-presentation__media">
        <PageHeroImage path="servicesContent.presentationImage" className="services-presentation__photo" src={photo?.src} alt={photo?.alt ?? ""} loading="lazy" sizes="auto, (max-width: 720px) 90vw, 40vw" style={{objectPosition: `${photo?.focalX ?? 50}% ${photo?.focalY ?? 50}%`}}/>
      </div>}
      <div className="services-presentation__copy">
      {(introTitle || introText || editor) && (
        <div className="services-presentation__block">
          {(introTitle || editor) && <PageText as="h2" path="servicesContent.introTitle" label="Título de presentación" value={introTitle || ""} />}
          {(introText || editor) && <PageText as="p" path="servicesContent.introText" label="Presentación de Servicios" value={introText || ""} multiline />}
        </div>
      )}
      {(approachTitle || approachText || editor) && (
        <div className="services-presentation__block">
          {(approachTitle || editor) && <PageText as="h2" path="servicesContent.approachTitle" label="Título de propuesta" value={approachTitle || ""} />}
          {(approachText || editor) && <PageText as="p" path="servicesContent.approachText" label="Propuesta de Servicios" value={approachText || ""} multiline />}
        </div>
      )}
      </div>
    </div>
  );
}
