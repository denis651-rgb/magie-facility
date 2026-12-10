"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { contactSegments } from "@/lib/menu-routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import "./floating-whatsapp.css";

export default function FloatingWhatsApp({ phone }: { phone: string }) {
  const segment = usePathname().split("/")[1];
  const locale = isLocale(segment) ? segment : "es";
  const copy = publicMessages[locale];
  const digits = phone.replace(/\D/g, "");
  const available = /^[1-9]\d{6,14}$/.test(digits);
  return (
    <Link
      className={available ? "public-floating-whatsapp public-floating-whatsapp--brand" : "public-floating-whatsapp"}
      href={
        available
          ? buildWhatsAppUrl(digits, copy.quoteMessage)
          : `/${locale}/${contactSegments[locale]}`
      }
      target={available ? "_blank" : undefined}
      rel={available ? "noopener noreferrer" : undefined}
      aria-label={copy.widgetContact}
      title={copy.widgetContact}
    >
      {available
        ? <img src="/icons/whatsapp.svg" alt="" width={38} height={38} />
        : <SiteIcon name="message" />}
    </Link>
  );
}
