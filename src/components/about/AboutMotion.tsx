"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

export default function AboutMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stage = root?.querySelector<HTMLElement>(".about-banner-stage");
    const banner = stage?.querySelector<HTMLElement>(".about-banner");
    if (!root || !stage || !banner) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let lastProgress = -1;

    const update = () => {
      frame = 0;
      const distance = Math.max(1, stage.offsetHeight - banner.offsetHeight);
      const progress = Math.max(0, Math.min(1, -stage.getBoundingClientRect().top / distance));
      if (progress === lastProgress) return;
      lastProgress = progress;
      banner.style.setProperty("--about-turn-progress", String(progress));
    };
    const schedule = () => {
      if (motion.matches && !frame) frame = requestAnimationFrame(update);
    };
    const configure = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastProgress = -1;
      root.classList.toggle("about-turn-enabled", motion.matches);
      if (motion.matches) update();
      else banner.style.removeProperty("--about-turn-progress");
    };

    configure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", configure);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", configure);
      cancelAnimationFrame(frame);
      root.classList.remove("about-turn-enabled");
      banner.style.removeProperty("--about-turn-progress");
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
