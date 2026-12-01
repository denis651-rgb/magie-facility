"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import styles from "./loading.module.css";

const LoadingContext = createContext<(() => () => void) | null>(null);

export function usePublicLoading() {
  const beginLoading = useContext(LoadingContext);
  useEffect(() => beginLoading?.(), [beginLoading]);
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
