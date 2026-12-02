"use client";

import Link from "next/link";
import PublicImage from "@/components/layout/PublicImage";
type Props = {
  service: {
    id: number;
    title: string;
    categoryName: string;
    summary?: string | null;
    href: string;
    image?: string;
    alt: string;
    focalX?: number | null;
    focalY?: number | null;
  };
  readLabel: string;
  onOpen?: () => void;
};
export default function ServiceTile({ service, readLabel, onOpen }: Props) {
  return (
    <article className="service-tile">
      <Link
        className="service-tile__link"
        href={service.href}
        aria-label={service.title}
        onClick={(event) => {
          if (
            !event.metaKey &&
            !event.ctrlKey &&
            !event.shiftKey &&
            event.button === 0
          )
            onOpen?.();
        }}
      >
        <span className="service-tile__visual">
          {service.image ? (
            <PublicImage
              src={service.image}
              alt={service.alt}
              loading="lazy"
              sizes="auto, (max-width: 600px) 90vw, 35vw"
              style={{
                objectPosition: `${service.focalX ?? 50}% ${service.focalY ?? 50}%`,
              }}
            />
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              width="56"
              height="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 18h24v22H12zM18 18v-6a6 6 0 0 1 12 0v6M18 28h12M24 22v12" />
            </svg>
          )}
        </span>
        <span className="service-tile__category">{service.categoryName}</span>
        <h3>
          <span className="service-tile__title">{service.title}</span>
        </h3>
        {service.summary && <p>{service.summary}</p>}
        <span className="service-tile__read">{readLabel} <span aria-hidden="true">↗</span></span>
      </Link>
    </article>
  );
}
