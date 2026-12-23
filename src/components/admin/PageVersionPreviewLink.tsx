"use client";

import { useLocale } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { defaultLocale, isLocale } from "@/i18n/config";
import styles from "./page-version-preview.module.css";

export default function PageVersionPreviewLink() {
  const pathname = usePathname();
  const { code } = useLocale();
  const match = pathname.match(/\/collections\/pages\/(\d+)\/versions\/(\d+)\/?$/);
  if (!match) return null;
  const locale = isLocale(code) ? code : defaultLocale;
  return <a className={styles.link} href={`/${locale}/version-preview/${match[1]}/${match[2]}`} target="_blank" rel="noopener noreferrer">Vista previa de esta versión ↗</a>;
}
