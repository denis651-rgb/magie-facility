"use client";

import { useRef, useState } from "react";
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
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = title.trim() || video.label;

  function open() {
    setPlaying(true);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  function close() {
    setPlaying(false);
    dialog.current?.close();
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

  return (
    <div className="project-video" data-provider={video.provider}>
      <button
        type="button"
        className="project-video__open"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`${t.watchVideo}: ${name}`}
      >
        {poster}
      </button>
      <dialog
        ref={dialog}
        className="project-video__dialog"
        aria-label={`${t.videos}: ${name}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => setPlaying(false)}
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
                allow="autoplay; fullscreen; picture-in-picture"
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
    </div>
  );
}
