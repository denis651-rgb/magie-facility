"use client";

import { useEffect, useRef } from "react";

export default function MetricCounter({ value }: { value: string }) {
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const number = numberRef.current;
    const parts = /^([+−-]?)(\d+)(?:([.,])(\d{1,2}))?(\s*[%+]?)$/.exec(value);
    if (!number || !parts || !("IntersectionObserver" in window)) return;

    const [ , prefix, integer, separator, fraction, suffix] = parts;
    const target = Number(integer + (fraction ? "." + fraction : ""));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !Number.isFinite(target) || target === 0) return;

    let frame = 0;
    let startedAt: number | undefined;
    const duration = 1100;
    function tick(time: number) {
      startedAt ??= time;
      const progress = Math.min((time - startedAt) / duration, 1);
      const amount = (target * (1 - (1 - progress) ** 3)).toFixed(fraction?.length ?? 0);
      number!.textContent = progress === 1 ? value : prefix + amount.replace(".", separator || ".") + suffix;
      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.2 });

    function stop() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      number!.textContent = value;
    }

    observer.observe(number);
    motion.addEventListener("change", stop);
    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, [value]);

  return (
    <span className="about-text about-stats__value">
      <span className="about-stats__accessible-value">{value}</span>
      <span ref={numberRef} aria-hidden="true">{value}</span>
    </span>
  );
}
