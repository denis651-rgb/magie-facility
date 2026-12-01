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
  return excludedPaths.includes(usePathname()) ? null : children;
}
