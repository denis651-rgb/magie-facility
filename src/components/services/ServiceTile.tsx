"use client";

import SiteIcon from "@/components/ui/SiteIcon";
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
            <SiteIcon name="service" />
          )}
        </span>
        <span className="service-tile__category">{service.categoryName}</span>
        <h3>
          <span className="service-tile__title">{service.title}</span>
        </h3>
        {service.summary && <p>{service.summary}</p>}
        <span className="service-tile__read">{readLabel} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span></span>
      </Link>
    </article>
  );
}
