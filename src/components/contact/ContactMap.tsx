import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from "@/i18n/config";
import {mapEmbedURL} from '@/lib/google-maps';
import type { ReactNode } from 'react';

export default function ContactMap({
  address,
  locale,
  title,
  titleNode,
  openLabel,
  mapQuery,
  mapURL,
  showAddress = true,
}: {
  address: string;
  locale: Locale;
  title: string;
  titleNode?: ReactNode;
  openLabel: string;
  mapQuery?: string | null;
  mapURL?: string | null;
  showAddress?: boolean;
}) {
  const query = encodeURIComponent(address);
  return (
    <div className="contact-map-card">
      <iframe
        src={mapEmbedURL(mapQuery || address, locale)}
        title={showAddress && address ? `${title}: ${address}` : title}
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={mapURL || `https://www.google.com/maps/search/?api=1&query=${query}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={showAddress && address ? `${openLabel}: ${address}` : openLabel}
      >
        <strong>{titleNode || title}</strong>
        {showAddress && address && <span>{address}</span>}
        <small>{openLabel} <SiteIcon name="arrow-up-right" /></small>
      </a>
    </div>
  );
}
