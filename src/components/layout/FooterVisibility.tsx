"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
export default function FooterVisibility({
  excludedPaths,
  children,
}: {
  excludedPaths: string[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  // The authenticated visual preview already renders the page's own footer.
  const whyPreview = /^\/(es|de|fr|it)\/editor\/why\/[1-9]\d*$/.test(pathname);
  return whyPreview || excludedPaths.includes(pathname) ? null : children;
}
