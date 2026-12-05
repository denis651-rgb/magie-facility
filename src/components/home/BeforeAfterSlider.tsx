"use client";

import PageText from "@/components/visual-editor/PageText";
import {usePageVisual} from "@/components/visual-editor/PageVisualContext";
import { useState, useRef, useEffect, useCallback } from "react";
import type { Locale } from "@/i18n/config";

export type CompareItem = {
  id: string;
  tag: string;
  title: string;
  description: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeStyle?: React.CSSProperties;
};

type Props = {
  locale: Locale;
  eyebrow: string;
  title: string;
  intro: string;
  beforeLabel: string;
  afterLabel: string;
  items: CompareItem[];
};

export default function BeforeAfterSlider({
  locale,
  eyebrow,
  title,
  intro,
  beforeLabel,
  afterLabel,
  items,
}: Props) {
  const editor=usePageVisual();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navLabels = {
    es: { prev: "Ejemplo anterior", next: "Siguiente ejemplo" },
    de: { prev: "Vorheriges Beispiel", next: "Nächstes Beispiel" },
    fr: { prev: "Exemple précédent", next: "Exemple suivant" },
    it: { prev: "Esempio precedente", next: "Esempio successivo" },
  }[locale];

  const activeItem = items[currentIndex] || items[0];
  const total = items.length;

  const goTo = useCallback(
    (idx: number) => {
      if (total <= 1) return;
      setCurrentIndex((idx + total) % total);
      setPosition(50);
    },
    [total],
  );

  // Smooth intro animation on first load
  useEffect(() => {
    if (editor) return;
    let current = 70;
    const interval = setInterval(() => {
      current -= 0.8;
      if (current <= 50) {
        current = 50;
        clearInterval(interval);
      }
      setPosition(current);
    }, 16);
    return () => clearInterval(interval);
  }, [Boolean(editor)]);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(Math.max(rawPct, 3), 97);
    setPosition(clamped);
  }, [Boolean(editor)]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (editor && (e.target as Element).closest("[data-visual-field]")) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignored if already released
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (editor && (e.target as Element).closest("[data-visual-field]")) return;
    if (e.key === "ArrowLeft") {
      setPosition((prev) => Math.max(prev - 5, 3));
    } else if (e.key === "ArrowRight") {
      setPosition((prev) => Math.min(prev + 5, 97));
    }
  };

  return (
    <section className="magie-compare" aria-labelledby="magie-compare-heading">
      <div className="magie-compare__header">
        <PageText as="p" className="magie-home__eyebrow" path="home.0.compareEyebrow" value={eyebrow} label="Texto de antes y después" multiline/>
        <PageText as="h2" id="magie-compare-heading" path="home.0.compareTitle" value={title} label="Texto de antes y después" multiline/>
        <PageText as="p" className="magie-compare__intro" path="home.0.compareIntro" value={intro} label="Texto de antes y después" multiline/>
      </div>

      <div
        ref={containerRef}
        className={`magie-compare__stage ${isDragging ? "is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        tabIndex={0}
        role="slider"
        aria-label={`${title} - ${activeItem.title}`}
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        onKeyDown={handleKeyDown}
      >
        {/* Capa DESPUÉS (Base completa) */}
        <div key={`after-${activeItem.id}`} className="magie-compare__layer magie-compare__layer--after">
          <img
            src={activeItem.afterSrc}
            alt={activeItem.afterAlt}
            loading="lazy"
            draggable={false}
          />
          <span className="magie-compare__badge magie-compare__badge--after">
            {afterLabel}
          </span>
        </div>

        {/* Capa ANTES (Recortada con clip-path) */}
        <div
          key={`before-${activeItem.id}`}
          className="magie-compare__layer magie-compare__layer--before"
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        >
          <img
            src={activeItem.beforeSrc}
            alt={activeItem.beforeAlt}
            style={activeItem.beforeStyle}
            loading="lazy"
            draggable={false}
          />
          <span className="magie-compare__badge magie-compare__badge--before">
            {beforeLabel}
          </span>
        </div>

        {/* Nombre y detalle del caso en la esquina inferior izquierda de la imagen */}
        <div className="magie-compare__corner" aria-live="polite">
          <PageText as="span" className="magie-compare__tag" path={`home.0.compareItems.${currentIndex}.tag`} value={activeItem.tag} label="Caso de antes y después" multiline/>
          <PageText as="h3" path={`home.0.compareItems.${currentIndex}.title`} value={activeItem.title} label="Caso de antes y después" multiline/>
          <PageText as="p" path={`home.0.compareItems.${currentIndex}.description`} value={activeItem.description} label="Caso de antes y después" multiline/>
        </div>

        {/* Botones laterales del carrusel */}
        {total > 1 && (
          <>
            <button
              type="button"
              className="magie-compare__nav magie-compare__nav--prev"
              aria-label={navLabels.prev}
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                goTo(currentIndex - 1);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
            <button
              type="button"
              className="magie-compare__nav magie-compare__nav--next"
              aria-label={navLabels.next}
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                goTo(currentIndex + 1);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </>
        )}

        {/* Barra divisoria y botón de arrastre */}
        <div
          className="magie-compare__handle"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          <div className="magie-compare__handle-line" />
          <div className="magie-compare__handle-circle">
            <svg viewBox="0 0 20 20" className="magie-compare__handle-arrows" aria-hidden="true">
              <path
                d="M7 4l-4 6 4 6M13 4l4 6-4 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Indicadores tipo carrusel */}
      {total > 1 && (
        <div className="magie-compare__controls">
          <div className="magie-compare__dots" role="tablist" aria-label={title}>
            {items.map((item, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${idx + 1} / ${total}: ${item.title}`}
                  className={`magie-compare__dot ${isActive ? "is-active" : ""}`}
                  onClick={() => goTo(idx)}
                />
              );
            })}
          </div>
          <span className="magie-compare__counter" aria-hidden="true">
            {String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>
      )}
    </section>
  );
}
