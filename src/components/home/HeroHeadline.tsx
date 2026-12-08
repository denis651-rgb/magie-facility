"use client";

import { useEffect, useState } from "react";
import SplitText from "./react-bits/SplitText";

export default function HeroHeadline({ lead, accent }: { lead: string; accent: string }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const intro = document.querySelector(".magie-clean-intro");
    const parent = intro?.parentNode;
    let active = true;
    const start = () => {
      void document.fonts.ready.then(() => {
        if (active && !motion.matches) setAnimate(true);
      });
    };

    const observer = new MutationObserver(() => {
      if (intro?.isConnected) return;
      observer.disconnect();
      start();
    });

    if (parent) observer.observe(parent, { childList: true });
    else start();

    const stop = () => {
      if (motion.matches) setAnimate(false);
    };
    motion.addEventListener("change", stop);
    return () => {
      active = false;
      observer.disconnect();
      motion.removeEventListener("change", stop);
    };
  }, []);

  const renderLine = (text: string) => animate ? (
    <SplitText
      text={text}
      tag="span"
      splitType="words, chars"
      trigger="load"
      textAlign="start"
      delay={9}
      duration={0.42}
      from={{ opacity: 0.65, y: 7 }}
      to={{ opacity: 1, y: 0 }}
      ease="power3.out"
    />
  ) : text;

  return (
    <h1 style={{whiteSpace: "pre-line"}}>
      <span>{renderLine(lead)}</span>
      {accent && <em>{renderLine(accent)}</em>}
    </h1>
  );
}
