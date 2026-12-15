"use client";

import { Fragment, useLayoutEffect, useRef } from "react";

export default function RevealHeading({ as: Heading, id, className, value }: {
  as: "h1" | "h2";
  id?: string;
  className?: string;
  value: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    const measure = () => {
      let previousTop = Number.NEGATIVE_INFINITY;
      let line = -1;
      for (const word of heading.querySelectorAll<HTMLElement>(".about-reveal-word")) {
        if (Math.abs(word.offsetTop - previousTop) > 1) {
          previousTop = word.offsetTop;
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
  }, [Heading, value]);

  return (
    <Heading ref={headingRef} id={id} className={className} aria-label={value} data-reveal="heading">
      {value.trim().split(/\s+/).map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="about-reveal-word" aria-hidden="true"><span>{word}</span></span>
        </Fragment>
      ))}
    </Heading>
  );
}
