import type {Page, CompanySetting} from '@/payload-types';
import type {Locale} from '@/i18n/config';
import {getContactCopy} from '@/lib/contact-content';
import {validContactDestination} from '@/lib/contact-form';
import ContactForm from './ContactForm';
import ContactIcon from './ContactIcon';
import ContactMap from './ContactMap';
import ContactText, {type ContactVisualControls} from './ContactText';
import './contact.css';

export type ContactCompany = Pick<CompanySetting, 'tradeName' | 'phone' | 'whatsapp' | 'email' | 'address' | 'postalCode' | 'city' | 'country' | 'socialLinks'>;
export type ContactViewProps = {page: Page; company: ContactCompany; locale: Locale; fallbackWhatsapp?: string};
export function publicContactCompany(company: CompanySetting): ContactCompany {
  const {tradeName,phone,whatsapp,email,address,postalCode,city,country,socialLinks} = company;
  return {tradeName,phone,whatsapp,email,address,postalCode,city,country,socialLinks};
}

export default function ContactPageView({page,company,locale,fallbackWhatsapp='',controls}: ContactViewProps & {controls?:ContactVisualControls}) {
  const settings: Partial<NonNullable<Page['contact']>> = page.contact || {};
  const copy = getContactCopy(settings,locale);
  const channel = settings.submissionChannel === "email" ? "email" : "whatsapp";
  const destination =
    channel === "email"
      ? company.email?.endsWith(".example")
        ? ""
        : company.email || ""
      : company.whatsapp || fallbackWhatsapp || "";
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
            <ContactText field="eyebrow" value={copy.eyebrow} label="Texto sobre el título" controls={controls} />
          </p>
          <ContactText field="title" value={copy.title} label="Título principal" as="h1" controls={controls} />
          <ContactText field="intro" value={copy.intro} label="Introducción" as="p" controls={controls} />
        </header>
        <div className="contact-layout">
          <ContactForm
            visualControls={controls}
            copy={copy}
            channel={channel}
            destination={destination}
          />
          <aside
            className="contact-company"
            aria-labelledby="contact-company-title"
          >
            <ContactText field="sideTitle" value={copy.sideTitle} label="Título junto al mapa" as="h2" id="contact-company-title" controls={controls} />
            <ContactText field="sideDescription" value={copy.sideDescription} label="Descripción junto al mapa" as="p" className="contact-company-description" controls={controls} />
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
              <ContactText field="socialEyebrow" value={copy.socialEyebrow} label="Texto sobre redes sociales" controls={controls} />
            </p>
            <ContactText field="socialTitle" value={copy.socialTitle} label="Título de redes sociales" as="h2" id="contact-social-title" controls={controls} />
            <ContactText field="socialDescription" value={copy.socialDescription} label="Descripción de redes sociales" as="p" controls={controls} />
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
