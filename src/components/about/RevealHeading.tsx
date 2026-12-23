"use client";

import { Fragment, useLayoutEffect, useRef } from "react";

export default function RevealHeading({ as: Heading, id, className, value, accent, variant = "about" }: {
  as: "h1" | "h2";
  id?: string;
  className?: string;
  value: string;
  accent?: string;
  variant?: "about" | "site";
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    const measure = () => {
      let previousTop = Number.NEGATIVE_INFINITY;
      let line = -1;
      for (const word of heading.querySelectorAll<HTMLElement>(".about-reveal-word")) {
        const top = word.getBoundingClientRect().top;
        if (Math.abs(top - previousTop) > 1) {
          previousTop = top;
          line++;
        }
        word.style.setProperty("--about-line-delay", `${150 * line}ms`);
      }
      if (Heading === "h1") heading.parentElement?.style.setProperty("--about-title-last-delay", `${150 * Math.max(0, line)}ms`);
    };
    measure();
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    resize?.observe(heading);
    return () => resize?.disconnect();
  }, [Heading, value, accent]);

  const words = (text: string) => text.trim().split(/(\s+)/).map((word, index) => (
    <Fragment key={index}>
      {/^[\s]+$/.test(word) ? word : <span className="about-reveal-word" aria-hidden="true"><span>{word}</span></span>}
    </Fragment>
  ));

  return (
    <Heading ref={headingRef} id={id} className={className} style={accent !== undefined ? { whiteSpace: "pre-line" } : undefined} aria-label={accent ? `${value} ${accent}` : value} data-reveal={variant === "about" ? "heading" : undefined} data-site-reveal={variant === "site" ? "heading" : undefined}>
      {accent !== undefined ? <><span>{words(value)}</span>{accent && <em>{words(accent)}</em>}</> : words(value)}
    </Heading>
  );
}
