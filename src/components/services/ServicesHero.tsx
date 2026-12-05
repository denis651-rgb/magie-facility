"use client";

import PageHeroImage,{PageImageButton} from "@/components/visual-editor/PageHeroImage";
import PageText from "@/components/visual-editor/PageText";
import { useEffect, useRef, type CSSProperties } from "react";

type Props = {
  eyebrow: string;
  title: string;
  defaultTitle?:string;
  defaultEyebrow?:string;
  subtitle?: string | null;
  image?: string;
  focalX?: number | null;
  focalY?: number | null;
  overlay: number;
  parallax: boolean;
  visualEditor?:boolean;
};

export default function ServicesHero({
  eyebrow,
  title,
  defaultTitle,
  defaultEyebrow,
  subtitle,
  image,
  focalX,
  focalY,
  overlay,
  parallax,
  visualEditor=false,
}: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || visualEditor || !parallax || !image) return;
    const media = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-width: 801px)",
    );
    let cleanup: (() => void) | undefined;
    const configure = () => {
      cleanup?.();
      element.style.setProperty("--hero-scroll", "0px");
      if (!media.matches) return;
      let visible = true;
      let frame = 0;
      const update = () => {
        frame = 0;
        const top = element.getBoundingClientRect().top;
        element.style.setProperty(
          "--hero-scroll",
          Math.min(72, Math.max(0, -top * 0.16)) + "px",
        );
      };
      const onScroll = () => {
        if (visible && !frame) frame = requestAnimationFrame(update);
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) onScroll();
      });
      observer.observe(element);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      cleanup = () => {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(frame);
      };
    };
    configure();
    media.addEventListener("change", configure);
    return () => {
      cleanup?.();
      media.removeEventListener("change", configure);
      element.style.removeProperty("--hero-scroll");
    };
  }, [parallax, image, visualEditor]);

  const style = { "--hero-overlay": overlay } as CSSProperties;
  return (
    <section
      className="services-cover"
      ref={root}
      style={style}
      aria-labelledby="services-cover-title"
    >
      {(image || visualEditor) && (
        <div className="services-cover__background" aria-hidden={!visualEditor}>
          <PageHeroImage
            editButton={false}
            className="services-cover__image"
            src={image}
            variant="hero"
            alt=""
            fetchPriority="high"
            loading="eager"
            sizes="100vw"
            style={{ objectPosition: `${focalX ?? 50}% ${focalY ?? 50}%` }}
          />
        </div>
      )}
      <div className="services-cover__shade" aria-hidden="true" />
      <PageImageButton/>
      <div className="services-cover__content">
        <PageText as="p" className="services-cover__eyebrow" path="servicesContent.heroEyebrow" label="Texto superior de Servicios" value={eyebrow} fallback={defaultEyebrow}/>
        <PageText as="h1" id="services-cover-title" path="servicesContent.heroTitle" label="Título de Servicios" value={title} fallback={defaultTitle} multiline />
        {(subtitle || visualEditor) && <PageText as="p" className="services-cover__subtitle" path="servicesContent.heroSubtitle" label="Subtítulo de Servicios" value={subtitle || ""} multiline />}
      </div>
    </section>
  );
}
