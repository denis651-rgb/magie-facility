"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

const targetSelector = "[data-site-reveal]";
const stateAttribute = "data-site-motion";

/** One scroll observer for the public site; independently animated regions must not be nested. */
export default function SiteMotion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (pathname.includes("/editor/") || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const root = document.body;
    const pending = new Set<HTMLElement>();
    let frame = 0;
    const finish = (element: HTMLElement, animate: boolean) => {
      if (!pending.delete(element)) return;
      intersection.unobserve(element);
      element.setAttribute(stateAttribute, animate ? "running" : "done");
    };
    const intersection = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) finish(entry.target as HTMLElement, true);
    }, { threshold: 0.06 });

    const register = () => {
      frame = 0;
      for (const target of root.querySelectorAll<HTMLElement>(targetSelector)) {
        if (target.hasAttribute(stateAttribute) || target.parentElement?.closest(targetSelector)) continue;
        if (target.matches(":focus-within")) {
          target.setAttribute(stateAttribute, "done");
          continue;
        }
        target.setAttribute(stateAttribute, "pending");
        pending.add(target);
        intersection.observe(target);
      }
      for (const target of pending) if (!target.isConnected) { intersection.unobserve(target); pending.delete(target); }
    };
    const mutations = new MutationObserver(records => {
      if (!frame && records.some(record => Array.from(record.addedNodes).some(node => node instanceof Element))) {
        frame = requestAnimationFrame(register);
      }
    });
    const focus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>(targetSelector);
      if (!target) return;
      finish(target, false);
      if (target.getAttribute(stateAttribute) === "running") target.setAttribute(stateAttribute, "done");
    };
    const animationEnd = (event: AnimationEvent) => {
      if (event.target instanceof HTMLElement && event.target.matches(`${targetSelector}[${stateAttribute}="running"]`) && event.animationName.startsWith("magie-site-")) {
        event.target.setAttribute(stateAttribute, "done");
      }
    };
    const reduceMotion = () => {
      if (!preference.matches) return;
      intersection.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      root.querySelectorAll<HTMLElement>(targetSelector).forEach(target => target.setAttribute(stateAttribute, "done"));
      pending.clear();
    };

    register();
    mutations.observe(root, { childList: true, subtree: true });
    root.addEventListener("focusin", focus);
    root.addEventListener("animationend", animationEnd);
    preference.addEventListener("change", reduceMotion);
    return () => {
      intersection.disconnect(); mutations.disconnect(); cancelAnimationFrame(frame);
      for (const target of pending) if (target.isConnected) target.removeAttribute(stateAttribute);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("animationend", animationEnd);
      preference.removeEventListener("change", reduceMotion);
    };
  }, [pathname]);

  return null;
}
