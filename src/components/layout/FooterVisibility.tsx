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
  const visualPreview = /^\/(es|de|fr|it)\/editor\/(why|contact)\/[1-9]\d*$/.test(pathname);
  return visualPreview || excludedPaths.includes(pathname) ? null : children;
}
