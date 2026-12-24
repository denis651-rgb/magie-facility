"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import Link from "next/link";
import { useId, type CSSProperties } from "react";
import PublicImage from "@/components/layout/PublicImage";
import { usePageVisual } from '@/components/visual-editor/PageVisualContext';
import ServiceCardText from './ServiceCardText';
import ServicePhotoTransition, { serviceDetailTransition } from "./ServicePhotoTransition";
import PageText from '@/components/visual-editor/PageText';
import type {Locale} from '@/i18n/config';
import {publicMessages} from '@/i18n/public-messages';
import type {CatalogIconName} from './catalog-visuals';
type Props = {
  service: {
    id: number;
    title: string;
    categoryName: string;
    summary?: string | null;
    href: string;
    image?: string;
    hasCoverImage: boolean;
    alt: string;
    serviceStyle: CSSProperties;
  };
  readLabel: string;
  onOpen?: () => void;
  locale?:Locale;
  tone?: number;
  shape?: number;
  categoryIcon?: CatalogIconName;
};
export default function ServiceTile({ service, onOpen,readLabel,locale='es',tone,shape,categoryIcon }: Props) {
  const editor = usePageVisual();
  const editing = editor?.editable;
  const sharePhoto = !editor && service.hasCoverImage && Boolean(service.image);
  const summaryId = useId();
  const visual = (
    <span className="service-tile__visual">
          {service.image ? (
            <PublicImage
              src={service.image}
              alt={service.alt}
              loading="lazy"
              sizes="auto, (max-width: 600px) 90vw, 35vw"
              style={service.serviceStyle}
            />
          ) : (
            <SiteIcon name="service" />
          )}
    </span>
  );
  const content = (
    <>
        <ServicePhotoTransition serviceId={service.id} enabled={sharePhoto}>{visual}</ServicePhotoTransition>
        <div className="service-tile__caption">
          <span className="service-tile__category">
            {categoryIcon && <SiteIcon name={categoryIcon} />}
            {service.categoryName}
          </span>
          <ServiceCardText id={service.id} title={service.title} summary={service.summary} titleClassName="service-tile__title record-text">
            <h3><span className="service-tile__title record-text">{service.title}</span></h3>
            {service.summary && <p id={summaryId} className="record-text">{service.summary}</p>}
          </ServiceCardText>
          {readLabel && <span className="service-tile__read"><PageText path="servicesContent.readLabel" value={readLabel} fallback={publicMessages[locale].serviceRead} label="Texto del enlace del servicio"/> <span aria-hidden="true"><SiteIcon name="arrow-up-right"/></span></span>}
        </div>
    </>
  );
  return (
    <article
      className="service-tile"
      data-service-id={service.id}
      data-catalog-tone={tone}
      data-catalog-shape={shape}
    >
      {editing ? <div className="service-tile__link service-tile__link--editing">{content}</div> : (
        <Link className="service-tile__link" href={service.href} aria-label={service.title}
          aria-describedby={service.summary ? summaryId : undefined}
          prefetch={sharePhoto ? true : undefined}
          transitionTypes={sharePhoto ? [serviceDetailTransition] : undefined}
          onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) onOpen?.();
          }}>
          {content}
        </Link>
      )}
    </article>
  );
}
