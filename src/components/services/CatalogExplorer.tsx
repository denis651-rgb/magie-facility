"use client";
import SiteIcon from "@/components/ui/SiteIcon";

import PageText from "@/components/visual-editor/PageText";
import PageControl from '@/components/visual-editor/PageControl';
import PublicImage from "@/components/layout/PublicImage";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import ServiceTile from "./ServiceTile";
import { catalogIcon, catalogShape, catalogTone } from "./catalog-visuals";
import type { Locale } from "@/i18n/config";
import { catalogMessages } from "@/i18n/catalog-messages";
import { publicMessages } from "@/i18n/public-messages";
import { usePathname, useSearchParams } from "next/navigation";
import { readCatalogVisit, saveCatalogVisit } from "@/lib/catalog-visit";
import { usePageVisual } from "@/components/visual-editor/PageVisualContext";
type Category = {
  id: number;
  name: string;
  description?: string | null;
  image?: string;
  categoryStyle: CSSProperties;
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
  hasCoverImage: boolean;
  serviceStyle: CSSProperties;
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
    categoryAction?: string;
    resultsTitle?: string;
    resultsIntro?: string;
  };
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const editor = usePageVisual();
  const inEditor = Boolean(editor);
  const catalog = useRef<HTMLElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const beforeFilter = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const revealedCards = useRef(new Set<string>());
  const visible = services.filter(
    (service) => selected === null || service.category === selected,
  );
  const categoryCounts = new Map<number, number>();
  for (const service of services) {
    categoryCounts.set(service.category, (categoryCounts.get(service.category) ?? 0) + 1);
  }
  const categoryOrder = new Map(categories.map((category, index) => [category.id, index]));
  useEffect(() => {
    if (inEditor || !catalog.current || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = catalog.current.querySelectorAll<HTMLElement>(".catalog-area, [data-service-id]");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        const item = target as HTMLElement;
        if (item.dataset.serviceId && revealedCards.current.has(item.dataset.serviceId)) { observer.unobserve(item); continue; }
        if (item.dataset.serviceId) revealedCards.current.add(item.dataset.serviceId);
        item.dataset.catalogRevealed = "true";
        observer.unobserve(item);
      }
    }, { threshold: 0.12 });
    targets.forEach((item) => {
      if (!item.dataset.catalogRevealed && !revealedCards.current.has(item.dataset.serviceId ?? "")) observer.observe(item);
    });
    return () => observer.disconnect();
  }, [inEditor, selected, services]);
  const scrollRequested = useRef(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const returnToken = searchParams.get("catalogReturn");
  const categoryParam = searchParams.get("categoria");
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
  const appliedCategoryParam = useRef(false);
  useLayoutEffect(() => {
    if (returnToken || appliedCategoryParam.current) return;
    const requested = Number(categoryParam);
    if (!Number.isInteger(requested) || requested <= 0) return;
    if (!categories.some((category) => category.id === requested)) return;
    appliedCategoryParam.current = true;
    setSelected(requested);
  }, [categoryParam, returnToken, categories]);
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
    const layout = beforeFilter.current;
    beforeFilter.current = null;
    const cards = results.current?.querySelectorAll("[data-service-id]");
    if (layout && cards?.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Flip.from(layout, { targets: Array.from(cards), duration: 0.35, ease: "power3.out", scale: false });
    }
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
    const cards = results.current?.querySelectorAll("[data-service-id]");
    if (!inEditor && cards?.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.registerPlugin(Flip);
      // Filtering is a layout transition. Finish any card entry before measuring the new layout.
      services.forEach(service => revealedCards.current.add(String(service.id)));
      cards.forEach(card => (card as HTMLElement).removeAttribute("data-catalog-revealed"));
      beforeFilter.current = Flip.getState(Array.from(cards));
    }
    scrollRequested.current = true;
    setSelected(category);
  };
  return (
    <section id="servicios-catalogo" className="catalog-explorer" aria-labelledby={id + "-title"} ref={catalog}>
      <header className="catalog-explorer__intro" data-site-reveal="up">
        <PageControl path="servicesContent" label="Administrar textos del catálogo y cotización"/>
        <PageText as="h2" id={id + "-title"} path="servicesContent.catalogTitle" label="Título del catálogo" value={labels?.title || t.areas} fallback={t.areas}/>
        <PageText as="p" path="servicesContent.catalogIntro" label="Introducción del catálogo" value={labels?.intro || t.intro} fallback={t.intro} multiline />
      </header>
      <div
        className="catalog-areas"
        role="group"
        aria-label={publicMessages[locale].services}
      >
        <button className="catalog-all" type="button" aria-pressed={selected===null} aria-controls={id+'-results'} onClick={() => select(null)}><PageText path="servicesContent.allLabel" value={labels?.all || t.all} fallback={t.all} label="Botón de todos los servicios"/></button>
        <div className="catalog-areas__grid">
          {categories.map((category, index) => (
            <button
              key={category.id}
              className="catalog-area"
              type="button"
              data-catalog-tone={catalogTone(index)}
              data-catalog-shape={catalogShape(index)}
              aria-pressed={selected === category.id}
              aria-controls={id + "-results"}
              onClick={event => {
                if (!(event.target as Element).closest('[contenteditable="plaintext-only"]')) select(category.id);
              }}
            >
              <span className="catalog-area__visual">
                {category.image ? (
                  <PublicImage
                    src={category.image}
                    sizes="auto, (max-width: 767px) 92vw, (max-width: 1023px) 46vw, (max-width: 1440px) 31vw, 450px"
                    alt=""
                    style={category.categoryStyle}
                  />
                ) : <span className="catalog-area__placeholder" aria-hidden="true"><SiteIcon name={catalogIcon(index)} /></span>}
              </span>
              <span className="catalog-area__body">
                <strong>{category.name}</strong>
                <small className="catalog-area__count">{t.count(categoryCounts.get(category.id) ?? 0)}</small>
                {category.description &&
                  category.description !== category.name && (
                    <span>{category.description}</span>
                  )}
                <small className="catalog-area__action">
                  <PageText path="servicesContent.sectionCopy.categoryAction" label="Botón para explorar una categoría" value={labels?.categoryAction || t.filter} fallback={t.filter} /> <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
                </small>
              </span>
            </button>
          ))}
        </div>
      </div>
      {categories.map(category=><PageControl key={category.id} collection="service-categories" id={category.id} label={`Editar categoría: ${category.name}`}/>)}
      <div id={id + "-results"} className="catalog-results" ref={results}>
        <div className="catalog-results__heading" data-site-reveal="fade">
          <div>
            {selected === null
              ? <PageText as="h2" id="catalog-results-start" path="servicesContent.sectionCopy.resultsTitle" label="Título del listado de servicios" value={labels?.resultsTitle || t.results} fallback={t.results} />
              : <h2 id="catalog-results-start">{categories.find((category) => category.id === selected)?.name}</h2>}
            {selected === null && (labels?.resultsIntro || inEditor) && <PageText as="p" className="catalog-results__intro" path="servicesContent.sectionCopy.resultsIntro" label="Subtítulo del listado de servicios" value={labels?.resultsIntro || ""} />}
          </div>
          <p className="catalog-results__count" role="status">{t.count(visible.length)}</p>
        </div>
          <div className="service-tiles">
            {visible.map((service, index) => {
              const categoryIndex = categoryOrder.get(service.category) ?? 0;
              return (
                <ServiceTile
                  key={service.id}
                  service={service}
                  locale={locale}
                  tone={catalogTone(categoryIndex)}
                  shape={catalogShape(index)}
                  categoryIcon={catalogIcon(categoryIndex)}
                  readLabel={labels?.read || t.read}
                  onOpen={() => saveCatalogVisit(pathname, selected, service.href)}
                />
              );
            })}
          </div>
        {!visible.length && <PageText as="p" path="servicesContent.emptyText" label="Mensaje sin servicios" value={labels?.empty || t.empty} fallback={t.empty} multiline />}
      </div>
    </section>
  );
}
