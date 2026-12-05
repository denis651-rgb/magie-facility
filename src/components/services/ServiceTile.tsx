"use client";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import PublicImage from "@/components/layout/PublicImage";
import PageControl from '@/components/visual-editor/PageControl';
import PageText from '@/components/visual-editor/PageText';
import type {Locale} from '@/i18n/config';
import {publicMessages} from '@/i18n/public-messages';
type Props = {
  service: {
    id: number;
    title: string;
    summary?: string | null;
    href: string;
    image?: string;
    alt: string;
    focalX?: number | null;
    focalY?: number | null;
  };
  index: number;
  onOpen?: () => void;
  readLabel?:string;
  locale?:Locale;
};
export default function ServiceTile({ service, index, onOpen,readLabel,locale='es' }: Props) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    const disable = () => {
      if (preference.matches) {
        observer.disconnect();
        element.classList.remove("has-motion");
      }
    };
    element.classList.add("has-motion");
    observer.observe(element);
    preference.addEventListener("change", disable);
    return () => {
      observer.disconnect();
      element.classList.remove("has-motion");
      preference.removeEventListener("change", disable);
    };
  }, []);
  return (
    <article
      className="service-tile"
      ref={root}
      style={
        {
          "--tile-delay": Math.min((index % 5) * 70, 280) + "ms",
        } as CSSProperties
      }
    >
      <Link
        className="service-tile__link"
        href={service.href}
        aria-label={service.title}
        onClick={(event) => {
          if (
            !event.metaKey &&
            !event.ctrlKey &&
            !event.shiftKey &&
            event.button === 0
          )
            onOpen?.();
        }}
      >
        <span className="service-tile__visual">
          {service.image ? (
            <PublicImage
              src={service.image}
              alt={service.alt}
              loading="lazy"
              sizes="auto, (max-width: 600px) 90vw, 35vw"
              style={{
                objectPosition: `${service.focalX ?? 50}% ${service.focalY ?? 50}%`,
              }}
            />
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              width="56"
              height="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 18h24v22H12zM18 18v-6a6 6 0 0 1 12 0v6M18 28h12M24 22v12" />
            </svg>
          )}
        </span>
        <h3>
          <span className="service-tile__title record-text">{service.title}</span>
        </h3>
        {service.summary && <p className="record-text">{service.summary}</p>}
        {readLabel && <span className="service-tile__read"><PageText path="servicesContent.readLabel" value={readLabel} fallback={publicMessages[locale].serviceRead} label="Texto del enlace del servicio"/> <span aria-hidden="true">↗</span></span>}
      </Link>
      <PageControl collection="services" id={service.id} label="Editar este servicio"/>
    </article>
  );
}
