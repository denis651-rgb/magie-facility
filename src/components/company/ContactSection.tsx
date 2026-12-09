import SiteIcon from "@/components/ui/SiteIcon";
import {showsCompanyAddress} from '@/lib/google-maps';
import config from "@payload-config";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ContactForm from "./ContactForm";
import { companyCopy } from "./copy";
import "./company.css";

function publicSocialURL(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export default async function ContactSection({ locale }: { locale: Locale }) {
  const payload = await getPayload({ config });
  const [company, services] = await Promise.all([
    payload.findGlobal({ slug: "company-settings", locale, fallbackLocale: false, depth: 0, overrideAccess: true }),
    payload.find({
      collection: "services", locale, fallbackLocale: false, draft: false, overrideAccess: true,
      depth: 0, pagination: false, sort: "sortOrder", where: { _status: { equals: "published" } },
    }),
  ]);
  const c = companyCopy[locale];
  const t = publicMessages[locale];
  const digits = (company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const whatsapp = /^[1-9]\d{6,14}$/.test(digits) ? digits : undefined;
  const telephone = company.phone?.replace(/[^+\d]/g, "");
  const email = company.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(company.email) ? company.email : undefined;
  const location = [company.address, company.postalCode, company.city, company.country].filter(Boolean).join(", ");
  const socials = (company.socialLinks || []).flatMap((item) => {
    const href = publicSocialURL(item.url);
    return href ? [{ ...item, href }] : [];
  });

  return (
    <main className="mf-company mf-contact-page">
      <section className="mf-container mf-contact-heading">
        <p className="mf-eyebrow">{t.contact}</p>
        <h1>{c.contactTitle}</h1>
        <p className="mf-company-lead">{c.contactIntro}</p>
      </section>
      <div className="mf-container mf-contact-grid">
        <aside className="mf-contact-details">
          <div className="mf-contact-details__content">
            <h2>{c.contactDetails}</h2>
            <p>{company.tradeName || "MAGIE Facility Service C&D"}</p>
            <dl>
              {whatsapp && <div><dt>WhatsApp</dt><dd><a href={buildWhatsAppUrl(whatsapp, t.quoteMessage)} target="_blank" rel="noopener noreferrer">+{whatsapp} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span></a></dd></div>}
              {telephone && <div><dt>{t.phone}</dt><dd><a href={`tel:${telephone}`}>{company.phone}</a></dd></div>}
              {email && <div><dt>{t.email}</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
              {showsCompanyAddress(company) && location && <div><dt>{c.locationLabel}</dt><dd>{location}</dd></div>}
            </dl>
            {socials.length > 0 && <div className="mf-contact-social"><p>{c.social}</p>{socials.map((item) => <a key={item.id || item.href} href={item.href} target="_blank" rel="noopener noreferrer">{item.platform} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span></a>)}</div>}
          </div>
          <img src="/images/magie-interior.webp" alt="" width={650} height={420} loading="lazy" />
        </aside>
        <ContactForm phone={whatsapp} email={email} services={[...new Set(services.docs.filter((item) => item.title && item.slug).map((item) => item.title))]} copy={c} />
      </div>
    </main>
  );
}
