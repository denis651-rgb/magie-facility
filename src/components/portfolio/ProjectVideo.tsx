"use client";

import { useEffect, useRef, useState } from "react";
import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from "@/i18n/config";
import type { VideoEmbed } from "@/lib/video-embed";
import { portfolioCopy } from "./copy";
import VideoProviderIcon from "./VideoProviderIcon";

export default function ProjectVideo({
  video,
  title,
  locale,
}: {
  video: VideoEmbed;
  title: string;
  locale: Locale;
}) {
  const t = portfolioCopy[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const [allowPreview, setAllowPreview] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const name = title.trim() || video.label;
  const youtubePreview =
    video.provider === "youtube" && video.embeddable && Boolean(video.previewEmbedUrl);

  useEffect(() => {
    if (!youtubePreview) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setAllowPreview(false);
      return;
    }
    const node = root.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: "200px 0px", threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [youtubePreview]);

  function open() {
    setPlaying(true);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  function silencePlayer() {
    const frame = dialog.current?.querySelector("iframe");
    if (!frame?.contentWindow) return;
    for (const func of ["mute", "pauseVideo"]) {
      frame.contentWindow.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*",
      );
    }
  }

  function close() {
    silencePlayer();
    dialog.current?.close();
  }

  function handleDialogClose() {
    setPlaying(false);
    setPreviewKey((key) => key + 1);
  }

  const poster = (
    <span className="project-video__poster">
      {video.thumbnail && !failed ? (
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          width={480}
          height={270}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="project-video__fallback">
          <VideoProviderIcon provider={video.provider} />
        </span>
      )}
      <span className="project-video__provider">
        <VideoProviderIcon provider={video.provider} />
        {video.label}
      </span>
      {video.embeddable && (
        <span className="project-video__play" aria-hidden="true">
          <SiteIcon name="play" />
        </span>
      )}
      <span className="project-video__info">
        <span className="project-video__title">{name}</span>
        <span className="project-video__hint">
          {video.embeddable ? t.watchVideo : `${t.viewOn} ${video.label}`}
          <SiteIcon name="arrow-up-right" />
        </span>
      </span>
    </span>
  );

  if (!video.embeddable) {
    return (
      <a
        className="project-video project-video--link"
        data-provider={video.provider}
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t.viewOn} ${video.label}: ${name}`}
      >
        {poster}
      </a>
    );
  }

  const playerDialog = (
    <dialog
      ref={dialog}
      className="project-video__dialog"
      aria-label={`${t.videos}: ${name}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onClose={handleDialogClose}
    >
      <div className="project-video__modal">
        <button
          type="button"
          className="project-video__close"
          onClick={close}
          aria-label={t.closeVideo}
        >
          <SiteIcon name="close" />
        </button>
        <div className="project-video__frame">
          {playing && video.embedUrl ? (
            <iframe
              src={video.embedUrl}
              title={name}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : null}
        </div>
        <p>
          <VideoProviderIcon provider={video.provider} />
          {name}
        </p>
      </div>
    </dialog>
  );

  if (youtubePreview) {
    return (
      <div
        ref={root}
        className="project-video project-video--autoplay"
        data-provider={video.provider}
      >
        <div className="project-video__autoplay-stage">
          {video.thumbnail && !failed ? (
            <img
              className="project-video__autoplay-poster"
              src={video.thumbnail}
              alt=""
              loading="lazy"
              width={480}
              height={270}
              onError={() => setFailed(true)}
            />
          ) : null}
          {allowPreview && inView && !playing && video.previewEmbedUrl ? (
            <iframe
              key={previewKey}
              className="project-video__autoplay-frame"
              src={video.previewEmbedUrl}
              title={`${t.watchVideo}: ${name}`}
              allow="autoplay; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              aria-hidden="true"
              loading="lazy"
              onLoad={(event) => {
                event.currentTarget.contentWindow?.postMessage(
                  JSON.stringify({ event: "command", func: "mute", args: [] }),
                  "*",
                );
              }}
            />
          ) : null}
          <button
            type="button"
            className="project-video__open project-video__open--overlay"
            onClick={open}
            aria-haspopup="dialog"
            aria-label={`${t.watchVideo}: ${name}`}
          >
            <span className="project-video__provider">
              <VideoProviderIcon provider={video.provider} />
              {video.label}
            </span>
            <span className="project-video__info">
              <span className="project-video__title">{name}</span>
              <span className="project-video__hint">
                {t.watchVideo}
                <SiteIcon name="arrow-up-right" />
              </span>
            </span>
          </button>
        </div>
        {playerDialog}
      </div>
    );
  }

  return (
    <div ref={root} className="project-video" data-provider={video.provider}>
      <button
        type="button"
        className="project-video__open"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`${t.watchVideo}: ${name}`}
      >
        {poster}
      </button>
      {playerDialog}
    </div>
  );
}
