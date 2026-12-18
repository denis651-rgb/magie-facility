"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import PageHeroImage,{PageImageButton} from "@/components/visual-editor/PageHeroImage";
import PageText from "@/components/visual-editor/PageText";
import RevealHeading from "@/components/about/RevealHeading";
import { useEffect, useRef, type CSSProperties } from "react";
import type { DesktopFraming } from "@/lib/desktop-framing";

type Props = {
  eyebrow: string;
  title: string;
  defaultTitle?:string;
  defaultEyebrow?:string;
  subtitle?: string | null;
  description?: string;
  image?: string;
  focalX?: number | null;
  focalY?: number | null;
  desktopFraming?: DesktopFraming;
  overlay: number;
  parallax: boolean;
  visualEditor?:boolean;
  exploreLabel: string; quoteLabel: string; quoteHref: string; externalQuote: boolean;
};

export default function ServicesHero({
  eyebrow,
  title,
  defaultTitle,
  defaultEyebrow,
  subtitle,
  description,
  image,
  focalX,
  focalY,
  desktopFraming,
  overlay,
  parallax,
  visualEditor=false,
  exploreLabel, quoteLabel, quoteHref, externalQuote,
}: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || visualEditor || !parallax || !image || !("IntersectionObserver" in window)) return;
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
      className={visualEditor ? "services-cover" : "services-cover services-cover--animated"}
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
            desktopFraming={desktopFraming}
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
        {visualEditor
          ? <PageText as="h1" id="services-cover-title" path="servicesContent.heroTitle" label="Título de Servicios" value={title} fallback={defaultTitle} multiline />
          : <RevealHeading as="h1" id="services-cover-title" className="services-cover__title" value={title} />}
        {(subtitle || visualEditor) && <PageText as="p" className="services-cover__subtitle" path="servicesContent.heroSubtitle" label="Subtítulo de Servicios" value={subtitle || ""} multiline />}
        {(description || visualEditor) && <PageText as="p" className="services-cover__description" path="servicesContent.sectionCopy.heroDescription" label="Descripción de la portada" value={description || ""} multiline />}
        <div className="services-cover__actions">
          <a
            className="services-action services-action--primary"
            href="#servicios-catalogo"
          >
            <PageText path="servicesContent.sectionCopy.exploreLabel" label="Botón para explorar los servicios" value={exploreLabel} /> <span aria-hidden="true"><SiteIcon name="arrow-down" /></span>
          </a>
          <a
            className="services-action services-action--outline"
            href={quoteHref}
            target={externalQuote ? "_blank" : undefined}
            rel={externalQuote ? "noopener noreferrer" : undefined}
          >
            <PageText path="servicesContent.quoteLabel" label="Botón de cotización" value={quoteLabel} /> <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
