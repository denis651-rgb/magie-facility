"use client";
import SiteIcon from "@/components/ui/SiteIcon";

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
import { usePageVisual } from "@/components/visual-editor/PageVisualContext";
import { useServiceCardRail } from "./useServiceCardRail";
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
  categoryName: string;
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
  const editor = usePageVisual();
  const results = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const visible = services.filter(
    (service) => selected === null || service.category === selected,
  );
  useServiceCardRail(rail, selected, visible.length, !editor);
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
  const id = useId();
  const t = catalogMessages[locale];
  const select = (category: number | null) => {
    if (selected === category) return;
    scrollRequested.current = true;
    setSelected(category);
  };
  return (
    <section id="servicios-catalogo" className="catalog-explorer" aria-labelledby={id + "-title"}>
      <header className="catalog-explorer__intro">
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
              onClick={() => select(category.id)}
            >
              <span className="catalog-area__visual">
                {category.image ? (
                  <PublicImage
                    src={category.image}
                    sizes="auto, (max-width: 767px) 92vw, (max-width: 1023px) 46vw, (max-width: 1440px) 31vw, 450px"
                    alt=""
                    style={{
                      objectPosition: `${category.focalX ?? 50}% ${category.focalY ?? 50}%`,
                    }}
                  />
                ) : <span className="catalog-area__placeholder" aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>}
              </span>
              <span className="catalog-area__body">
                <strong>{category.name}</strong>
                {category.description &&
                  category.description !== category.name && (
                    <span>{category.description}</span>
                  )}
                <small className="catalog-area__action">
                  {t.filter} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
                </small>
              </span>
            </button>
          ))}
        </div>
      </div>
      {categories.map(category=><PageControl key={category.id} collection="service-categories" id={category.id} label={`Editar categoría: ${category.name}`}/>)}
      <div id={id + "-results"} className="catalog-results" ref={results}>
        <h2 id="catalog-results-start" aria-live="polite">
          {selected === null
            ? t.results
            : categories.find((category) => category.id === selected)?.name}
        </h2>
        <div className={editor ? undefined : "service-card-rail"} ref={rail}>
          <div className="service-tiles" key={selected ?? "all"}>
            {visible.map((service) => (
              <ServiceTile
                key={service.id}
                service={service}
                locale={locale}
                readLabel={labels?.read || publicMessages[locale].serviceRead}
                onOpen={() => saveCatalogVisit(pathname, selected, service.href)}
              />
            ))}
          </div>
        </div>
        {!visible.length && <PageText as="p" path="servicesContent.emptyText" label="Mensaje sin servicios" value={labels?.empty || t.empty} fallback={t.empty} multiline />}
      </div>
    </section>
  );
}
