"use client";

import { useEffect, useRef } from "react";
import { defaultHomeBannerVideo } from "@/lib/page-banner-media";

export default function HeroVideo({
  src = defaultHomeBannerVideo,
  className = "magie-home__hero-media",
}: {
  src?: string;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      if (motion.matches) {
        video.pause();
        video.classList.remove("is-playing");
      } else {
        void video.play().catch(() => {
          // The hero background remains visible when autoplay is unavailable.
        });
      }
    };
    syncPlayback();
    motion.addEventListener("change", syncPlayback);
    return () => motion.removeEventListener("change", syncPlayback);
  }, [src]);

  return (
    <div className={className} aria-hidden="true">
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="metadata"
        tabIndex={-1}
        onPlaying={(event) => event.currentTarget.classList.add("is-playing")}
        onError={(event) => event.currentTarget.classList.remove("is-playing")}
      >
        <source src={src} />
      </video>
    </div>
  );
}
