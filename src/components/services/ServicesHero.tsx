"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import PageHeroImage,{PageImageButton} from "@/components/visual-editor/PageHeroImage";
import PageText from "@/components/visual-editor/PageText";
import { useEffect, useRef, type PointerEvent, type CSSProperties } from "react";

function moveExploreButton(event: PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType !== "mouse" ||
    !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches
  ) return;

  const link = event.currentTarget;
  const bounds = link.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  link.style.setProperty("--explore-x", `${x * 14}px`);
  link.style.setProperty("--explore-y", `${y * 10}px`);
}

function resetExploreButton(event: PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.removeProperty("--explore-x");
  event.currentTarget.style.removeProperty("--explore-y");
}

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
  exploreLabel: string; quoteLabel: string; quoteHref: string; externalQuote: boolean;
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
  exploreLabel, quoteLabel, quoteHref, externalQuote,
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
        <div className="services-cover__actions">
          <a
            className="services-cover__explore"
            href="#servicios-catalogo"
            onPointerMove={visualEditor ? undefined : moveExploreButton}
            onPointerLeave={resetExploreButton}
            onPointerCancel={resetExploreButton}
          >
            <span className="services-action services-action--primary">
              {exploreLabel} <span aria-hidden="true"><SiteIcon name="arrow-down" /></span>
            </span>
          </a>
          <a
            className="services-action services-action--outline"
            href={quoteHref}
            target={externalQuote ? "_blank" : undefined}
            rel={externalQuote ? "noopener noreferrer" : undefined}
          >
            {quoteLabel} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
