"use client";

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
      className="public-floating-whatsapp"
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
      <svg
        viewBox="0 0 24 24"
        width="34"
        height="34"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.46 0 .1 5.35.1 11.94c0 2.1.55 4.15 1.6 5.96L0 24l6.27-1.64a11.9 11.9 0 0 0 5.77 1.47h.01c6.59 0 11.95-5.35 11.95-11.94 0-3.19-1.24-6.18-3.48-8.41Zm-8.47 18.33h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.24-.38a9.86 9.86 0 0 1-1.52-5.25c0-5.48 4.46-9.94 9.95-9.94a9.87 9.87 0 0 1 7.03 2.92 9.87 9.87 0 0 1 2.91 7.03c0 5.48-4.46 9.86-9.98 9.86Zm5.46-7.43c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.46-.88-.78-1.47-1.74-1.64-2.04-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.71.22 1.36.19 1.87.11.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
      </svg>
    </Link>
  );
}
