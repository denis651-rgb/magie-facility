"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import Link from "next/link";
import PublicImage from "@/components/layout/PublicImage";
import { usePageVisual } from '@/components/visual-editor/PageVisualContext';
import ServiceCardText from './ServiceCardText';
import PageText from '@/components/visual-editor/PageText';
import type {Locale} from '@/i18n/config';
import {publicMessages} from '@/i18n/public-messages';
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
  locale?:Locale;
};
export default function ServiceTile({ service, onOpen,readLabel,locale='es' }: Props) {
  const editing = usePageVisual()?.editable;
  const content = (
    <>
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
        <div className="service-tile__caption">
          <span className="service-tile__category">{service.categoryName}</span>
          <ServiceCardText id={service.id} title={service.title} summary={service.summary} titleClassName="service-tile__title record-text">
            <h3><span className="service-tile__title record-text">{service.title}</span></h3>
            {service.summary && <p className="record-text">{service.summary}</p>}
          </ServiceCardText>
          {readLabel && <span className="service-tile__read"><PageText path="servicesContent.readLabel" value={readLabel} fallback={publicMessages[locale].serviceRead} label="Texto del enlace del servicio"/> <span aria-hidden="true"><SiteIcon name="arrow-up-right"/></span></span>}
        </div>
    </>
  );
  return (
    <article className="service-tile">
      {editing ? <div className="service-tile__link service-tile__link--editing">{content}</div> : (
        <Link className="service-tile__link" href={service.href} aria-label={service.title}
          onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) onOpen?.();
          }}>
          {content}
        </Link>
      )}
    </article>
  );
}
