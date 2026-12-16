"use client";

import { usePublicLoading } from "./public-loading";
import styles from "./loading.module.css";

export default function Loading() {
  usePublicLoading();
  return <div className={styles.loadingSpace} data-public-loading-space aria-hidden="true" />;
}
