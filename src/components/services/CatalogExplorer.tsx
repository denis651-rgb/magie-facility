"use client";

import PageText from "@/components/visual-editor/PageText";
import PageControl from '@/components/visual-editor/PageControl';
import PublicImage from "@/components/layout/PublicImage";
import { useId, useLayoutEffect, useRef, useState } from "react";
import ServiceTile from "./ServiceTile";
import type { Locale } from "@/i18n/config";
import { catalogMessages } from "@/i18n/catalog-messages";
import { publicMessages } from "@/i18n/public-messages";
import { usePathname, useSearchParams } from "next/navigation";
import { readCatalogVisit, saveCatalogVisit } from "@/lib/catalog-visit";
type Category = {
  id: number;
  name: string;
  description?: string | null;
  image?: string;
  focalX?: number | null;
  focalY?: number | null;
};
type Card = {
  id: number;
  title: string;
  summary?: string | null;
  category: number;
  href: string;
  image?: string;
  alt: string;
  focalX?: number | null;
  focalY?: number | null;
};
export default function CatalogExplorer({
  locale,
  categories,
  services,
  labels,
}: {
  locale: Locale;
  categories: Category[];
  services: Card[];
  labels?: {
    title?: string | null;
    intro?: string | null;
    all?: string | null;
    read?: string | null;
    empty?: string | null;
  };
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const scrollRequested = useRef(false);
  const pathname = usePathname();
  const returnToken = useSearchParams().get("catalogReturn");
  const pendingReturn = useRef<{
    category: number | null;
    y: number;
    width: number;
  } | null>(null);
  useLayoutEffect(() => {
    if (!returnToken) return;
    const visit = readCatalogVisit(pathname);
    const valid = visit?.token === returnToken;
    const category =
      valid && categories.some((item) => item.id === visit.category)
        ? visit.category
        : null;
    pendingReturn.current = {
      category,
      y: valid ? visit.y : -1,
      width: valid ? visit.width : 0,
    };
    setSelected(category);
  }, [pathname, returnToken, categories]);
  useLayoutEffect(() => {
    const visit = pendingReturn.current;
    if (!visit || selected !== visit.category || !results.current) return;
    pendingReturn.current = null;
    scrollRequested.current = false;
    const headerHeight =
      document.querySelector(".public-header")?.getBoundingClientRect()
        .height ?? 0;
    const top =
      visit.y >= 0 && visit.width === window.innerWidth
        ? visit.y
        : results.current.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          20;
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  }, [selected, returnToken]);
  useLayoutEffect(() => {
    if (!scrollRequested.current || !results.current) return;
    scrollRequested.current = false;
    const headerHeight =
      document.querySelector(".public-header")?.getBoundingClientRect()
        .height ?? 0;
    const top =
      results.current.getBoundingClientRect().top +
      window.scrollY -
      headerHeight -
      20;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, [selected]);
  const intro = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = intro.current;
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
      { threshold: 0.15 },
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
  const id = useId();
  const t = catalogMessages[locale];
  const visible = services.filter(
    (service) => selected === null || service.category === selected,
  );
  return (
    <section className="catalog-explorer" aria-labelledby={id + "-title"}>
      <header className="catalog-explorer__intro" ref={intro}>
        <PageControl path="servicesContent" label="Administrar textos del catálogo y presupuesto"/>
        <PageText as="h2" id={id + "-title"} path="servicesContent.catalogTitle" label="Título del catálogo" value={labels?.title || t.areas} fallback={t.areas}/>
        <PageText as="p" path="servicesContent.catalogIntro" label="Introducción del catálogo" value={labels?.intro || t.intro} fallback={t.intro} multiline />
      </header>
      <div
        className="catalog-areas"
        role="group"
        aria-label={publicMessages[locale].services}
      >
        <button className="catalog-all" type="button" aria-pressed={selected===null} aria-controls={id+'-results'} onClick={()=>{scrollRequested.current=true;setSelected(null)}}><PageText path="servicesContent.allLabel" value={labels?.all || t.all} fallback={t.all} label="Botón de todos los servicios"/></button>
        <div className="catalog-areas__grid">
          {categories.map((category) => (
            <button
              key={category.id}
              className="catalog-area"
              type="button"
              aria-pressed={selected === category.id}
              aria-controls={id + "-results"}
              onClick={() => {
                scrollRequested.current = true;
                setSelected((current) =>
                  current === category.id ? null : category.id,
                );
              }}
            >
              {category.image && (
                <PublicImage
                  src={category.image}
                  sizes="auto, (max-width: 540px) 92vw, (max-width: 800px) 46vw, (max-width: 1440px) 31vw, 450px"
                  alt=""
                  loading="lazy"
                  style={{
                    objectPosition: `${category.focalX ?? 50}% ${category.focalY ?? 50}%`,
                  }}
                />
              )}
              <span className="catalog-area__body">
                <strong>{category.name}</strong>
                {category.description &&
                  category.description !== category.name && (
                    <span>{category.description}</span>
                  )}
                <small>
                  {
                    services.filter(
                      (service) => service.category === category.id,
                    ).length
                  }{" "}
                  · {t.results}
                </small>
              </span>
            </button>
          ))}
        </div>
      </div>
      {categories.map(category=><PageControl key={category.id} collection="service-categories" id={category.id} label={`Editar categoría: ${category.name}`}/>)}
      <div id={id + "-results"} className="catalog-results" ref={results}>
        <h2 id="catalog-results-start">
          {selected === null
            ? t.results
            : categories.find((category) => category.id === selected)?.name}
        </h2>
        <p className="catalog-results__count" role="status" aria-live="polite">
          {t.results}: {visible.length}
        </p>
        <div className="service-tiles">
          {visible.map((service, index) => (
            <ServiceTile
              key={(selected ?? "all") + "-" + service.id}
              service={service}
              index={index}
              locale={locale}
              readLabel={labels?.read || publicMessages[locale].serviceRead}
              onOpen={() => saveCatalogVisit(pathname, selected, service.href)}
            />
          ))}
        </div>
        {!visible.length && <PageText as="p" path="servicesContent.emptyText" label="Mensaje sin servicios" value={labels?.empty || t.empty} fallback={t.empty} multiline />}
      </div>
    </section>
  );
}
