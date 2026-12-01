"use client";

import { useEffect, useRef } from "react";

const heroVideoSrc = "/videos/MAGIE_FACILITY_VIDEO_PUBLICITARIO.mp4";

export default function HeroVideo({ poster }: { poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    void video.play().catch(() => {
      // The still image remains visible when autoplay is unavailable.
    });
  }, []);

  return (
    <div className="magie-home__hero-media" aria-hidden="true">
      <img src={poster} alt="" fetchPriority="high" />
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        tabIndex={-1}
        onPlaying={(event) => event.currentTarget.classList.add("is-playing")}
        onError={(event) => event.currentTarget.classList.remove("is-playing")}
      >
        <source src={heroVideoSrc} type="video/mp4" />
      </video>
    </div>
  );
}
