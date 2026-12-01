"use client";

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
  eyebrow,
  title,
  intro,
  beforeLabel,
  afterLabel,
  items,
}: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeItem = items[currentIndex] || items[0];

  // Smooth intro animation on first load
  useEffect(() => {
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
  }, []);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(Math.max(rawPct, 3), 97);
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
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
    if (e.key === "ArrowLeft") {
      setPosition((prev) => Math.max(prev - 5, 3));
    } else if (e.key === "ArrowRight") {
      setPosition((prev) => Math.min(prev + 5, 97));
    }
  };

  return (
    <section className="magie-compare" aria-labelledby="magie-compare-heading">
      <div className="magie-compare__header">
        <p className="magie-home__eyebrow">{eyebrow}</p>
        <h2 id="magie-compare-heading">{title}</h2>
        <p className="magie-compare__intro">{intro}</p>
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
        <div className="magie-compare__layer magie-compare__layer--after">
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

      {/* Reseña del trabajo activo */}
      <div className="magie-compare__caption">
        <span className="magie-compare__tag">{activeItem.tag}</span>
        <h3>{activeItem.title}</h3>
        <p>{activeItem.description}</p>
      </div>

      {/* Selector de casos (01, 02, 03, 04) */}
      <div className="magie-compare__thumbs" role="tablist" aria-label="Casos de comparación">
        {items.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`magie-compare__thumb-button ${isActive ? "is-active" : ""}`}
              onClick={() => {
                setCurrentIndex(idx);
                setPosition(50);
              }}
            >
              <span className="magie-compare__thumb-num">0{idx + 1}</span>
              <span className="magie-compare__thumb-title">{item.title}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
