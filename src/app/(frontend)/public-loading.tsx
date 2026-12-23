"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { serviceSegments } from "@/lib/menu-routes";
import styles from "./loading.module.css";

const LoadingContext = createContext<(() => () => void) | null>(null);

export function usePublicLoading() {
  const beginLoading = useContext(LoadingContext);
  useEffect(() => beginLoading?.(), [beginLoading]);
}

export function PublicPageContent({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    const element = content.current;
    if (!element) return;

    const rememberHeight = () => {
      if (element.querySelector("[data-public-loading-space]")) return;
      const height = element.getBoundingClientRect().height;
      if (height > 0) element.style.setProperty("--public-page-block-size", `${height}px`);
    };

    rememberHeight();
    const observer = new ResizeObserver(rememberHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const element = content.current;
    const changed = pathname !== previousPath.current;
    previousPath.current = pathname;
    if (!element || !changed || pathname.includes("/editor/") || pathname.includes("/version-preview/")) return;
    const [, locale, section, slug] = pathname.split("/");
    if (isLocale(locale) && section === serviceSegments[locale] && slug) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !element.animate) return;
    let animation: Animation | undefined;
    const start = () => {
      if (element.querySelector("[data-public-loading-space]")) return;
      observer.disconnect();
      // The shared service photograph already owns the navigation to the detail view.
      if (element.querySelector(".service-info-page") || new URLSearchParams(window.location.search).has("catalogReturn")) return;
      element.setAttribute("data-site-page-fading", "");
      animation = element.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 350, easing: "ease-out" });
      void animation.finished.then(() => element.removeAttribute("data-site-page-fading"), () => {});
    };
    const observer = new MutationObserver(start);
    observer.observe(element, { childList: true, subtree: true });
    const reduce = () => { if (motion.matches) { observer.disconnect(); animation?.cancel(); element.removeAttribute("data-site-page-fading"); } };
    motion.addEventListener("change", reduce);
    start();
    return () => { observer.disconnect(); animation?.cancel(); element.removeAttribute("data-site-page-fading"); motion.removeEventListener("change", reduce); };
  }, [pathname]);

  return <div ref={content}>{children}</div>;
}

export function PublicLoading({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(0);
  const beginLoading = useCallback(() => {
    setPending((count) => count + 1);
    return () => setPending((count) => count - 1);
  }, []);

  return (
    <LoadingContext.Provider value={beginLoading}>
      {children}
      {pending > 0 && <div className={styles.navigationProgress} aria-hidden="true" />}
    </LoadingContext.Provider>
  );
}
