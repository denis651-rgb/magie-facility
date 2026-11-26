"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./loading.module.css";

const LoadingContext = createContext<(() => () => void) | null>(null);
const introKey = "magie-intro-seen";
const startupTimeout = 2_000;
const playbackTimeout = 10_000;
const fadeTime = 300;

export function usePublicLoading() {
  const beginLoading = useContext(LoadingContext);
  useEffect(() => beginLoading?.(), [beginLoading]);
}

export function PublicLoading({
  children,
  skipIntroLabel,
}: {
  children: ReactNode;
  skipIntroLabel: string;
}) {
  const [pending, setPending] = useState(0);
  const [visible, setVisible] = useState(true);
  const [firstLoad, setFirstLoad] = useState(true);
  const beginLoading = useCallback(() => {
    setPending((count) => count + 1);
    setVisible(true);
    return () => setPending((count) => count - 1);
  }, []);
  const hide = useCallback(() => {
    setFirstLoad(false);
    setVisible(false);
  }, []);

  return (
    <LoadingContext.Provider value={beginLoading}>
      {children}
      {visible && (
        <LoadingOverlay
          firstLoad={firstLoad}
          ready={pending === 0}
          skipIntroLabel={skipIntroLabel}
          onDone={hide}
        />
      )}
      <noscript><style>{"[data-public-loader]{display:none!important}"}</style></noscript>
    </LoadingContext.Provider>
  );
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(introKey, "1");
  } catch {
    // Restricted browser storage still allows the intro for this visit.
  }
}

function LoadingOverlay({
  firstLoad,
  ready,
  skipIntroLabel,
  onDone,
}: {
  firstLoad: boolean;
  ready: boolean;
  skipIntroLabel: string;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<"checking" | "video" | "finished">(
    firstLoad ? "checking" : "finished",
  );
  const [showFrame, setShowFrame] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const fade = ready && phase === "finished";

  useEffect(() => {
    if (!firstLoad) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(introKey) === "1";
    } catch {
      // Keep the intro available when browser storage is restricted.
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPhase(seen || motion.matches ? "finished" : "video");
    const stopMotion = () => {
      if (!motion.matches) return;
      setShowFrame(false);
      setPhase("finished");
    };
    motion.addEventListener("change", stopMotion);
    return () => motion.removeEventListener("change", stopMotion);
  }, [firstLoad]);

  const stopVideo = useCallback(() => {
    setShowFrame(false);
    setPhase("finished");
  }, []);

  useEffect(() => {
    if (phase !== "video") return;
    const timer = window.setTimeout(stopVideo, showFrame ? playbackTimeout : startupTimeout);
    return () => window.clearTimeout(timer);
  }, [phase, showFrame, stopVideo]);

  useEffect(() => {
    if (!fade) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, reducedMotion ? 0 : fadeTime);
    return () => window.clearTimeout(timer);
  }, [fade, onDone]);

  const skipVideo = () => {
    markIntroSeen();
    video.current?.pause();
    setPhase("finished");
  };

  return (
    <div
      data-public-loader
      data-fading={fade}
      data-intro={phase === "video" || showFrame}
      className={styles.overlay}
    >
      <div className={styles.logo} role="status" aria-label="MAGIE Facility Service C&D" />
      {(phase === "video" || showFrame) && (
        <video
          ref={video}
          className={styles.video}
          src="/videos/video-de-entrada.mp4"
          autoPlay
          muted
          playsInline
          aria-hidden="true"
          onPlaying={() => {
            markIntroSeen();
            setShowFrame(true);
          }}
          onEnded={() => setPhase("finished")}
          onError={stopVideo}
        />
      )}
      {phase === "video" && (
        <button type="button" className={styles.skip} onClick={skipVideo}>
          {skipIntroLabel}
        </button>
      )}
    </div>
  );
}
