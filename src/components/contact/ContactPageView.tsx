import type {Page, CompanySetting} from '@/payload-types';
import type {Locale} from '@/i18n/config';
import {getContactCopy} from '@/lib/contact-content';
import {validContactDestination} from '@/lib/contact-form';
import {showsCompanyAddress} from '@/lib/google-maps';
import {defaultContactBannerImage} from '@/lib/page-banner-media';
import {pageImageURL} from '@/lib/page-preview-media';
import RevealHeading from '@/components/about/RevealHeading';
import ContactForm from './ContactForm';
import ContactIcon from './ContactIcon';
import ContactMap from './ContactMap';
import ContactVisit from './ContactVisit';
import ContactFaqItem from './ContactFaqItem';
import ContactText, {type ContactVisualControls} from './ContactText';
import './contact.css';
import PageHeroImage, {PageImageButton} from '@/components/visual-editor/PageHeroImage';

export type ContactCompany = Pick<CompanySetting, 'tradeName' | 'phone' | 'whatsapp' | 'email' | 'address' | 'postalCode' | 'city' | 'country' | 'socialLinks' | 'googleMapsQuery' | 'googleMapsResolvedUrl' | 'googleMapsAddressMode'>;
export type ContactViewProps = {page: Page; company: ContactCompany; locale: Locale; fallbackWhatsapp?: string};
export function publicContactCompany(company: CompanySetting): ContactCompany {
  const {tradeName,phone,whatsapp,email,address,postalCode,city,country,socialLinks,googleMapsQuery,googleMapsResolvedUrl,googleMapsAddressMode} = company;
  return {tradeName,phone,whatsapp,email,address,postalCode,city,country,socialLinks,googleMapsQuery,googleMapsResolvedUrl,googleMapsAddressMode};
}

export default function ContactPageView({page,company,locale,fallbackWhatsapp='',controls}: ContactViewProps & {controls?:ContactVisualControls}) {
  const settings: Partial<NonNullable<Page['contact']>> = page.contact || {};
  const copy = getContactCopy(settings,locale);
  const heroImageID = typeof page.heroImage === 'object' ? page.heroImage?.id : page.heroImage;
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
      <main>
        <header className="contact-banner">
          <div className="contact-banner-photo">
            <PageHeroImage
              src={heroImageID && page.heroImage ? pageImageURL(page, page.heroImage, locale) : defaultContactBannerImage}
              alt=""
              variant="hero"
              desktopFraming={page.heroImage}
              sizes="(max-width: 760px) 100vw, 55vw"
              loading="eager"
              fetchPriority="high"
              width={1200}
              height={800}
              editButton={false}
            />
          </div>
          <PageImageButton />
          <div className="contact-intro contact-container">
          <p className="contact-eyebrow">
            <span />
            <ContactText field="eyebrow" value={copy.eyebrow} label="Texto sobre el título" controls={controls} />
          </p>
          {controls ? <ContactText field="title" value={copy.title} label="Título principal" as="h1" controls={controls} /> : <RevealHeading as="h1" value={copy.title} className="contact-text" variant="site" />}
          <ContactText field="intro" value={copy.intro} label="Introducción" as="p" controls={controls} reveal="after-title" />
          </div>
        </header>
        <div className="contact-container contact-body">
        <div className="contact-layout">
          <ContactForm
            visualControls={controls}
            copy={copy}
            channel={channel}
            destination={destination}
            reveal
          />
          <aside
            className="contact-company" data-site-reveal="right"
            aria-labelledby="contact-company-title"
          >
            <ContactText field="sideTitle" value={copy.sideTitle} label="Título junto al formulario" as="h2" id="contact-company-title" controls={controls} />
            <ContactText field="sideDescription" value={copy.sideDescription} label="Descripción junto al formulario" as="p" className="contact-company-description" controls={controls} />
            {settings.showVisit !== false && <ContactVisit copy={copy} locale={locale} controls={controls} />}
            <address className="contact-company-details">
              {company.phone && (
                <div className="contact-detail-row">
                  <span className="contact-detail-icon" data-channel="phone">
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
                  <span className="contact-detail-icon" data-channel="whatsapp">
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
                    <span className="contact-detail-icon" data-channel="email">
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
              {settings.showMap === true && showsCompanyAddress(company) && !company.address && address && <p>{address}</p>}
            </address>
          </aside>
            {settings.showMap === true && (company.address || company.googleMapsQuery) && (
              <div className="contact-company-map" data-site-reveal="fade">
                <ContactMap
                  address={address}
                  locale={locale}
                  title={copy.mapTitle}
                  titleNode={controls && <ContactText field="mapTitle" value={copy.mapTitle} label="Título de la ubicación" controls={controls} />}
                  openLabel={copy.openMap}
                  mapQuery={company.googleMapsQuery}
                  mapURL={company.googleMapsResolvedUrl}
                  showAddress={showsCompanyAddress(company)}
                />
              </div>
            )}
        </div>
        {settings.showSocial !== false && (
          <section
            className="contact-social" data-site-reveal="up"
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
                      <span className="contact-social-icon" aria-hidden="true"><ContactIcon name={item.platform} url={item.url} /></span>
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
                      <span className="contact-social-icon" aria-hidden="true"><ContactIcon name={platform} /></span>
                      <strong>{platform}</strong>
                      <span>{copy.soon}</span>
                    </div>
                  ))}
            </div>
          </section>
        )}
        {settings.showFaq !== false && Boolean(settings.faqs?.length) && (
          <section className="contact-faq" aria-labelledby="contact-faq-title" data-site-reveal="up">
            <ContactText field="faqTitle" value={copy.faqTitle} label="Título de preguntas frecuentes" as="h2" id="contact-faq-title" controls={controls} />
            <div className="contact-faq-list">
              {settings.faqs?.map((item, index) => {
                const question = <ContactText field={`faqs.${index}.question`} value={item.question} label={`Pregunta ${index + 1}`} controls={controls} />;
                const answer = <ContactText field={`faqs.${index}.answer`} value={item.answer} label={`Respuesta ${index + 1}`} as="p" className="contact-faq-answer" controls={controls} />;
                return controls?.editable ? (
                  <div className="contact-faq-item" key={item.id || index}>
                    <h3 className="contact-faq-question">{question}</h3>
                    {answer}
                  </div>
                ) : (
                  <ContactFaqItem question={question} key={item.id || index}>
                    {answer}
                  </ContactFaqItem>
                );
              })}
            </div>
          </section>
        )}
        </div>
      </main>
    </div>
  );
}
