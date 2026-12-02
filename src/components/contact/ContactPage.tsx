import { getPayload } from "payload";
import config from "@payload-config";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import { contactMessages, type ContactCopy } from "@/i18n/contact-messages";
import { validContactDestination } from "@/lib/contact-form";
import ContactForm from "./ContactForm";
import ContactIcon from "./ContactIcon";
import ContactMap from "./ContactMap";
import "./contact.css";
import { notFound } from "next/navigation";
import type { Page } from "@/payload-types";

export const contactSectionData = cache(async (locale: Locale) => {
  const payload = await getPayload({ config });
  const [pages, company] = await Promise.all([
    payload.find({
      collection: "pages",
      where: {
        and: [
          { pageDesign: { equals: "contact" } },
          { _status: { equals: "published" } },
        ],
      },
      draft: false,
      limit: 1,
      sort: "id",
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.findGlobal({
      slug: "company-settings",
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
  ]);
  const page = pages.docs[0];
  const settings: Partial<NonNullable<Page["contact"]>> = page?.contact || {};
  const defaults = contactMessages[locale];
  const copy = { ...defaults } as ContactCopy;
  for (const key of Object.keys(defaults) as (keyof ContactCopy)[]) {
    const value = settings[key as keyof typeof settings];
    if (typeof value === "string" && value.trim()) copy[key] = value;
  }
  const channel: "whatsapp" | "email" =
    settings.submissionChannel === "email" ? "email" : "whatsapp";
  const destination =
    channel === "email"
      ? company.email?.endsWith(".example")
        ? ""
        : company.email || ""
      : company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  return { settings, company, copy, page, channel, destination };
});

export const contactPageData = cache(async (locale: Locale) => {
  const data = await contactSectionData(locale);
  if (!data.page) notFound();
  return { ...data, page: data.page };
});

export default async function ContactPage({ locale }: { locale: Locale }) {
  const { settings, company, copy, channel, destination } =
    await contactPageData(locale);
  const name = company.tradeName || "MAGIE Facility Service C&D";
  const address = [
    company.address,
    company.postalCode,
    company.city,
    company.country,
  ]
    .filter(Boolean)
    .join(", ");
  const socials = (company.socialLinks || []).flatMap((item) => {
    try {
      const url = new URL(item.url);
      if (
        !["https:", "http:"].includes(url.protocol) ||
        url.username ||
        url.password
      )
        return [];
      return [{ ...item, url: url.href }];
    } catch {
      return [];
    }
  });
  return (
    <div className="contact-page">
      <main className="contact-container">
        <header className="contact-intro">
          <p className="contact-eyebrow">
            <span />
            {copy.eyebrow}
          </p>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </header>
        <div className="contact-layout">
          <ContactForm
            copy={copy}
            channel={channel}
            destination={destination}
          />
          <aside
            className="contact-company"
            aria-labelledby="contact-company-title"
          >
            <h2 id="contact-company-title">{copy.sideTitle}</h2>
            <p className="contact-company-description">
              {copy.sideDescription}
            </p>
            {company.address && (
              <ContactMap
                address={address}
                locale={locale}
                title={copy.mapTitle}
                openLabel={copy.openMap}
              />
            )}
            <address className="contact-company-details">
              {company.phone && (
                <div className="contact-detail-row">
                  <span className="contact-detail-icon">
                    <ContactIcon name="phone" />
                  </span>
                  <span>
                    <small>
                      {copy.phone}
                      {company.phone === "+41 00 000 00 00" && " · Demo"}
                    </small>
                    <strong>{company.phone}</strong>
                  </span>
                </div>
              )}
              {company.whatsapp && (
                <div className="contact-detail-row">
                  <span className="contact-detail-icon">
                    <ContactIcon name="whatsapp" />
                  </span>
                  <span>
                    <small>WhatsApp</small>
                    <strong>{company.whatsapp}</strong>
                  </span>
                </div>
              )}
              {company.email &&
                validContactDestination("email", company.email) && (
                  <div className="contact-detail-row">
                    <span className="contact-detail-icon">
                      <ContactIcon name="email" />
                    </span>
                    <span>
                      <small>
                        {copy.email}
                        {company.email.endsWith(".example") && " · Demo"}
                      </small>
                      <strong>{company.email}</strong>
                    </span>
                  </div>
                )}
              {!company.address && address && <p>{address}</p>}
            </address>
          </aside>
        </div>
        {settings.showSocial !== false && (
          <section
            className="contact-social"
            aria-labelledby="contact-social-title"
          >
            <p className="contact-eyebrow">
              <span />
              {copy.socialEyebrow}
            </p>
            <h2 id="contact-social-title">{copy.socialTitle}</h2>
            <p>{copy.socialDescription}</p>
            <div className="contact-social-grid">
              {socials.length
                ? socials.map((item) => (
                    <a
                      key={item.id || item.url}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ContactIcon name={item.platform} />
                      <strong>{item.platform}</strong>
                      {item.handle && <span>{item.handle}</span>}
                      <span className="contact-social-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ))
                : ["Facebook", "Instagram", "TikTok"].map((platform) => (
                    <div
                      key={platform}
                      className="contact-social-soon"
                      aria-disabled="true"
                    >
                      <ContactIcon name={platform} />
                      <strong>{platform}</strong>
                      <span>{copy.soon}</span>
                    </div>
                  ))}
            </div>
          </section>
        )}
      </main>
      <footer className="contact-footer contact-container">
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <span>{copy.footer}</span>
      </footer>
    </div>
  );
}
