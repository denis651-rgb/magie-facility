import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from "@/i18n/config";

export default function ContactMap({
  address,
  locale,
  title,
  openLabel,
}: {
  address: string;
  locale: Locale;
  title: string;
  openLabel: string;
}) {
  const query = encodeURIComponent(address);
  return (
    <div className="contact-map-card">
      <iframe
        src={`https://maps.google.com/maps?q=${query}&hl=${locale}&z=16&output=embed`}
        title={`${title}: ${address}`}
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${query}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${openLabel}: ${address}`}
      >
        <strong>{title}</strong>
        <span>{address}</span>
        <small>{openLabel} <SiteIcon name="arrow-up-right" /></small>
      </a>
    </div>
  );
}
