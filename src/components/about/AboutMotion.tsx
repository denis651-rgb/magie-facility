"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

export default function AboutMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const banner = rootRef.current?.querySelector<HTMLElement>(".about-banner");
    if (!banner || !("IntersectionObserver" in window)) return;

    const desktopMotion = window.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let visible = false;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = Math.min(48, Math.max(0, -banner.getBoundingClientRect().top * 0.12));
      banner.style.setProperty("--about-video-offset", `${offset}px`);
    };
    const schedule = () => {
      if (visible && desktopMotion.matches && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const configure = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (desktopMotion.matches) schedule();
      else banner.style.removeProperty("--about-video-offset");
    };

    observer.observe(banner);
    window.addEventListener("scroll", schedule, { passive: true });
    desktopMotion.addEventListener("change", configure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      desktopMotion.removeEventListener("change", configure);
      cancelAnimationFrame(frame);
      banner.style.removeProperty("--about-video-offset");
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const marquee = root.querySelector("[data-marquee]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === marquee) {
            marquee.classList.toggle("is-visible", entry.isIntersecting);
            continue;
          }
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );

    const revealFocused = (event: FocusEvent) => {
      const element = event.target;
      if (!(element instanceof Element)) return;
      const target = element.closest("[data-reveal]");
      if (target && root.contains(target)) {
        target.classList.add("is-revealed");
        observer.unobserve(target);
      }
    };

    const disableMotion = () => {
      if (!preference.matches) return;
      observer.disconnect();
      root.classList.remove("motion-enabled");
      targets.forEach((target) => target.classList.add("is-revealed"));
    };

    root.classList.add("motion-enabled");
    targets.forEach((target) => observer.observe(target));
    if (marquee) observer.observe(marquee);
    root.addEventListener("focusin", revealFocused);
    preference.addEventListener("change", disableMotion);

    return () => {
      observer.disconnect();
      root.classList.remove("motion-enabled");
      root.removeEventListener("focusin", revealFocused);
      preference.removeEventListener("change", disableMotion);
    };
  }, []);

  return (
    <div className="about-motion" ref={rootRef}>
      {children}
    </div>
  );
}
