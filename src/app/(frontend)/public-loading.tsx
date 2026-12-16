"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./loading.module.css";

const LoadingContext = createContext<(() => () => void) | null>(null);

export function usePublicLoading() {
  const beginLoading = useContext(LoadingContext);
  useEffect(() => beginLoading?.(), [beginLoading]);
}

export function PublicPageContent({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);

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
