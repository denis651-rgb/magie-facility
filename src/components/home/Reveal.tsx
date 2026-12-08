"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {usePageVisual} from '@/components/visual-editor/PageVisualContext';

export default function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const editor=usePageVisual();

  useEffect(() => {
    const element = ref.current;
    if (!element || editor) return;
    const items = element.querySelectorAll<HTMLElement>("[data-reveal-item]");
    element.dataset.revealReady = "true";
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => { item.dataset.visible = "true"; });
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.visible = "true";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [Boolean(editor)]);

  return <div ref={ref} className={className} data-reveal-root>{children}</div>;
}
