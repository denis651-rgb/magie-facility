"use client";

import { useEffect, useState } from "react";
import HeroVideo from "@/components/home/HeroVideo";

export default function AboutBannerVideo({ videoId }: { videoId?: string }) {
  const [allowMotion, setAllowMotion] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowMotion(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  if (!videoId) {
    return <HeroVideo src="/videos/video-de-entrada.mp4" className="about-banner__video" />;
  }
  if (!allowMotion) return null;

  const params = new URLSearchParams({
    autoplay: "1", mute: "1", controls: "0", loop: "1", playlist: videoId, playsinline: "1",
  });

  return (
    <div className="about-banner__video about-banner__video--youtube" aria-hidden="true">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
        title="YouTube"
        allow="autoplay"
        referrerPolicy="strict-origin-when-cross-origin"
        tabIndex={-1}
      />
    </div>
  );
}
