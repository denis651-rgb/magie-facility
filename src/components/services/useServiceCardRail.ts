"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const desktopMotion = "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function useServiceCardRail(
  rail: RefObject<HTMLDivElement | null>,
  selection: number | null,
  count: number,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const viewport = rail.current;
    const track = viewport?.querySelector<HTMLElement>(".service-tiles");
    if (!viewport || !track || !enabled || count < 2) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia(viewport);
    media.add(desktopMotion, () => {
      viewport.classList.add("service-card-rail--active");
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const headerHeight = () => document.querySelector(".public-header")?.getBoundingClientRect().height ?? 0;
      if (!distance()) {
        viewport.classList.remove("service-card-rail--active");
        return;
      }
      const horizontal = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: viewport,
          start: () => `top top+=${headerHeight()}`,
          end: () => `+=${window.innerHeight * 2.5}`,
          pin: true,
          scrub: 0.1,
          invalidateOnRefresh: true,
        },
      });

      const cards = Array.from(track.querySelectorAll<HTMLElement>(".service-tile"));
      const cleanups = cards.map((card) => {
        const link = card.querySelector(".service-tile__link");
        const visual = card.querySelector(".service-tile__visual");
        if (!link || !visual) return () => {};

        if (card.offsetLeft >= viewport.clientWidth) {
          gsap.from(link, {
            rotation: 15,
            scale: 0.5,
            xPercent: 20,
            duration: 1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontal,
              start: "left right",
              end: "right right",
              toggleActions: "play none none reverse",
            },
          });
        }

        const zoom = gsap.to(visual, { scale: 1.05, duration: 0.3, ease: "power4.inOut", paused: true });
        const enter = () => zoom.restart();
        const leave = () => zoom.reverse();
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointerleave", leave);
        return () => {
          card.removeEventListener("pointerenter", enter);
          card.removeEventListener("pointerleave", leave);
        };
      });

      const focusCard = (event: FocusEvent) => {
        if (!(event.target instanceof Element)) return;
        const card = event.target.closest<HTMLElement>(".service-tile");
        const trigger = horizontal.scrollTrigger;
        const travel = distance();
        if (!card || !trigger || !travel) return;
        const currentOffset = horizontal.progress() * travel;
        const cardEnd = card.offsetLeft + card.offsetWidth;
        if (card.offsetLeft >= currentOffset && cardEnd <= currentOffset + viewport.clientWidth) return;
        const offset = gsap.utils.clamp(0, travel, card.offsetLeft - 8);
        trigger.scroll(trigger.start + (trigger.end - trigger.start) * offset / travel);
        ScrollTrigger.update();
        trigger.getTween()?.progress(1);
      };
      track.addEventListener("focusin", focusCard);
      return () => {
        viewport.classList.remove("service-card-rail--active");
        track.removeEventListener("focusin", focusCard);
        cleanups.forEach((cleanup) => cleanup());
      };
    });
    return () => media.revert();
  }, [rail, selection, count, enabled]);
}
