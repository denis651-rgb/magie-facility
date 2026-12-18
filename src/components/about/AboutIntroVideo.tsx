"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";

const videoTitles = {
  es: "Video de presentación de MAGIE",
  de: "Unternehmensvideo von MAGIE",
  fr: "Vidéo de présentation de MAGIE",
  it: "Video di presentazione di MAGIE",
} satisfies Record<Locale, string>;

export default function AboutIntroVideo({ videoId, locale }: { videoId: string; locale: Locale }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const params = new URLSearchParams({ autoplay: "1", mute: "1", loop: "1", playlist: videoId, controls: "1", fs: "1", playsinline: "1", rel: "0", hl: locale });
  return (
    <div className="about-intro-video" ref={frame}>
      {visible && <iframe
        key={videoId}
        src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
        title={videoTitles[locale]}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />}
    </div>
  );
}
