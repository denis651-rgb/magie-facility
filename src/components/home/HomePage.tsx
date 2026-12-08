import SiteIcon from "@/components/ui/SiteIcon";
import { RichText } from "@payloadcms/richtext-lexical/react";
import config from "@payload-config";
import Link from "next/link";
import { getPayload } from "payload";

import ServiceCatalog from "@/components/services/ServiceCatalog";
import HeroVideo from "./HeroVideo";
import HeroHeadline from "./HeroHeadline";
import LightRays from "./react-bits/LightRays";
import type { Locale } from "@/i18n/config";
import type { Media, Page } from "@/payload-types";
import { publicMessages } from "@/i18n/public-messages";
import { aboutSegments, contactSegments, projectSegments, servicePath, whySegments } from "@/lib/menu-routes";
import { publicCatalogPath } from "@/lib/public-pages";
import { serviceImage } from "@/lib/public-services";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ContactForm from "@/components/contact/ContactForm";
import { contactSectionData } from "@/components/contact/ContactPage";
import "@/components/contact/contact.css";
import { homeCopy } from "./copy";
import BeforeAfterSlider from "./BeforeAfterSlider";
import Reveal from "./Reveal";
import "./home.css";

export default async function HomePage({ locale, page: passedPage }: { locale: Locale; page?: Page }) {
  const payload = await getPayload({ config });
  const t = publicMessages[locale];
  const copy = homeCopy[locale];
  const scope = { locale, fallbackLocale: false, overrideAccess: true } as const;
  const published = { _status: { equals: "published" } };
  const [navigation, company, services, projects, catalog, contactData, aboutPages] = await Promise.all([
    payload.findGlobal({ slug: "navigation", depth: 0 }),
    payload.findGlobal({ slug: "company-settings", depth: 1, ...scope }),
    payload.find({
      collection: "services",
      ...scope,
      draft: false,
      depth: 1,
      pagination: false,
      where: published,
      sort: "sortOrder",
    }),
    payload.find({
      collection: "projects",
      ...scope,
      draft: false,
      depth: 1,
      pagination: false,
      where: { ...published, featured: { equals: true } },
      sort: "-createdAt",
    }),
    publicCatalogPath(locale),
    contactSectionData(locale),
    payload.find({
      collection: "pages",
      ...scope,
      draft: false,
      depth: 0,
      limit: 1,
      where: { ...published, pageDesign: { equals: "about" } },
    }),
  ]);
  const selected = navigation.homePage;
  const homeID = typeof selected === "object" ? selected?.id : selected;
  const pages = !passedPage && homeID
    ? await payload.find({
        collection: "pages",
        ...scope,
        draft: false,
        depth: 1,
        limit: 1,
        where: { ...published, id: { equals: homeID } },
      })
    : undefined;
  const selectedPage = passedPage ?? pages?.docs[0];
  const page = selectedPage?.title ? selectedPage : undefined;
  const h = page?.home?.[0];
  const pageMediaSrc = (media: number | Media | null | undefined, fallback: string) => {
    const mediaID = typeof media === "object" ? media?.id : media;
    return mediaID && page ? `/media/paginas/${page.id}?media=${mediaID}` : fallback;
  };
  const pageTitleIsDefault = !page?.title || /^(inicio|home|startseite|accueil)(?:\s*[|:–-].*)?$/i.test(page.title.trim());
  const heroHeadline = h?.headline || (pageTitleIsDefault ? copy.headline : page.title!);
  const heroIntro = h?.intro || copy.intro;
  const aboutData = aboutPages.docs[0]?.about;
  const purpose = {
    eyebrow: h?.purposeEyebrow || copy.purpose.eyebrow,
    title: h?.purposeTitle || copy.purpose.title,
    intro: h?.purposeIntro || copy.purpose.intro,
    missionTitle: aboutData?.missionTitle || h?.missionTitle || copy.purpose.missionTitle,
    missionText: aboutData?.mission || h?.missionText || copy.purpose.missionText,
    visionTitle: aboutData?.visionTitle || h?.visionTitle || copy.purpose.visionTitle,
    visionText: aboutData?.vision || h?.visionText || copy.purpose.visionText,
    pillars: h?.pillars?.length ? h.pillars : copy.purpose.pillars,
  };
  const compare = {
    eyebrow: h?.compareEyebrow || copy.compare.eyebrow,
    title: h?.compareTitle || copy.compare.title,
    intro: h?.compareIntro || copy.compare.intro,
    beforeLabel: h?.compareBeforeLabel || copy.compare.beforeLabel,
    afterLabel: h?.compareAfterLabel || copy.compare.afterLabel,
    items: h?.compareItems?.length
      ? h.compareItems.map((item, idx) => {
          const base = copy.compare.items[idx] || copy.compare.items[0];
          return {
            id: item.id || base.id,
            tag: item.tag,
            title: item.title,
            description: item.description,
            beforeSrc: pageMediaSrc(item.beforeImage, base.beforeSrc),
            afterSrc: pageMediaSrc(item.afterImage, base.afterSrc),
            beforeAlt: item.beforeAlt || base.beforeAlt,
            afterAlt: item.afterAlt || base.afterAlt,
          };
        })
      : copy.compare.items,
  };
  const serviceTitle = h?.serviceTitle || copy.serviceTitle;
  const sectorsTitle = h?.sectorsTitle || copy.sectorsTitle;
  const sectorsIntro = h?.sectorsIntro || copy.sectorsIntro;
  const sectors = h?.sectors?.length ? h.sectors : copy.sectors;
  const whyEyebrow = h?.whyEyebrow || copy.why;
  const whyTitle = h?.whyTitle || copy.whyTitle;
  const whyText = h?.whyText || copy.whyText;
  const qualities = h?.qualities?.length ? h.qualities : copy.qualities;
  const projectText = h?.projectText || copy.projectText;
  const testimonialsTitle = h?.testimonialsTitle || copy.testimonialsTitle;
  const testimonialsIntro = h?.testimonialsIntro || copy.testimonialsIntro;
  const testimonials = h?.testimonials?.length
    ? h.testimonials.map((item) => ({ ...item, rating: Math.min(5, Math.max(1, item.rating ?? 5)) }))
    : copy.testimonials;
  const processEyebrow = h?.processEyebrow || copy.process;
  const processTitle = h?.processTitle || copy.processTitle;
  const steps = h?.steps?.length ? h.steps : copy.steps;
  const coverageTitle = h?.coverageTitle || copy.coverageTitle;
  const coverageIntro = h?.coverageIntro || copy.coverageIntro;
  const cantons = h?.cantons?.length ? h.cantons.map((c) => c.label) : copy.cantons;
  const guaranteeTitle = h?.guaranteeTitle || copy.guaranteeTitle;
  const guaranteeText = h?.guaranteeText || copy.guaranteeText;
  const headlineSplit = heroHeadline.lastIndexOf(". ");
  const headlineLead = headlineSplit > 0 ? heroHeadline.slice(0, headlineSplit + 1) : heroHeadline;
  const headlineAccent = headlineSplit > 0 ? heroHeadline.slice(headlineSplit + 2) : "";
  const companyName = company.tradeName || "MAGIE Facility Service C&D";
  const phone = (company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const quote = /^[1-9]\d{6,14}$/.test(phone) ? buildWhatsAppUrl(phone, t.quoteMessage) : undefined;
  const contactHref = `/${locale}/${contactSegments[locale]}`;
  const catalogHref = page?.showServices ? "#home-services" : catalog;
  const featuredServices = services.docs.filter((service) => service.title && service.slug).slice(0, 3);
  const featuredProjects = projects.docs.filter((project) => project.title).slice(0, 3);
  const allProjectsLabel = {
    es: "Ver todos los trabajos",
    de: "Alle Referenzen ansehen",
    fr: "Voir toutes les réalisations",
    it: "Vedi tutti i lavori",
  }[locale];

  function quoteButton() {
    return quote ? (
      <a className="magie-home__button magie-home__button--primary" href={quote} target="_blank" rel="noopener noreferrer">
        {t.quoteShort} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
      </a>
    ) : (
      <Link className="magie-home__button magie-home__button--primary" href={contactHref}>
        {t.quoteShort} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span>
      </Link>
    );
  }

  return (
    <main className="magie-home">
      <section className="magie-home__hero">
        <HeroVideo />
        <div className="magie-home__hero-light" aria-hidden="true">
          <LightRays
            raysOrigin="top-right"
            raysColor="#a8d98b"
            raysSpeed={0.32}
            rayLength={1.3}
            lightSpread={0.85}
            raySharpness={0.12}
            intensity={0.75}
            maxDevicePixelRatio={0.75}
            followMouse={false}
            clickPulse={false}
            intro={false}
          />
        </div>
        <div className="magie-home__hero-copy">
          <p className="magie-home__brand">{companyName}</p>
          <HeroHeadline key={heroHeadline} lead={headlineLead} accent={headlineAccent} />
          <p>{heroIntro}</p>
          <div className="magie-home__actions">
            {quoteButton()}
            <Link className="magie-home__button" href={catalogHref}>{t.services}</Link>
          </div>
        </div>
        <div className="magie-home__hero-seal" aria-hidden="true">
          <span>MAGIE</span>
          <strong>{t.services}</strong>
        </div>
        <a className="magie-home__scroll" href="#home-purpose-heading" aria-label={purpose.title}>
          <span aria-hidden="true"><SiteIcon name="arrow-down" /></span>
        </a>
      </section>

      <Reveal><section data-reveal-item className="magie-purpose magie-home__section" aria-labelledby="home-purpose-heading">
        <div className="magie-home__section-heading">
          <div>
            <p className="magie-home__eyebrow">{purpose.eyebrow}</p>
            <h2 id="home-purpose-heading">{purpose.title}</h2>
            <p className="magie-purpose__intro">{purpose.intro}</p>
          </div>
          <Link className="magie-home__section-link" href={`/${locale}/${aboutSegments[locale]}`}>{t.about} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span></Link>
        </div>

        <div className="magie-purpose__grid">
          <div className="magie-purpose__card magie-purpose__card--mission">
            <span className="magie-purpose__card-tag">{purpose.missionTitle}</span>
            <p>{purpose.missionText}</p>
          </div>
          <div className="magie-purpose__card magie-purpose__card--vision">
            <span className="magie-purpose__card-tag">{purpose.visionTitle}</span>
            <p>{purpose.visionText}</p>
          </div>
        </div>

        <div className="magie-purpose__pillars">
          {purpose.pillars.map((pillar) => (
            <div key={pillar.title} className="magie-purpose__pillar">
              <span className="magie-purpose__pillar-check" aria-hidden="true"><SiteIcon name="check" /></span>
              <div>
                <strong>{pillar.title}</strong>
                <p>{pillar.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section></Reveal>

      <Reveal><div data-reveal-item className="magie-home__section">
        <BeforeAfterSlider
          locale={locale}
          eyebrow={compare.eyebrow}
          title={compare.title}
          intro={compare.intro}
          beforeLabel={compare.beforeLabel}
          afterLabel={compare.afterLabel}
          items={compare.items}
        />
      </div></Reveal>

      {page?.showServices ? (
        <Reveal><div data-reveal-item id="home-services" className="magie-home__section magie-home__catalog">
          <ServiceCatalog locale={locale} />
        </div></Reveal>
      ) : (
        <Reveal><section data-reveal-item id="home-services" className="magie-home__section" aria-labelledby="home-services-heading">
          <div className="magie-home__section-heading">
            <div>
              <p className="magie-home__eyebrow">{t.services}</p>
              <h2 id="home-services-heading">{serviceTitle}</h2>
            </div>
            <Link className="magie-home__section-link" href={catalog}>{t.allServices} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span></Link>
          </div>
          {featuredServices.length > 0 ? (
            <div className="magie-home__grid">
              {featuredServices.map((service) => (
                <article data-reveal-item className="magie-home__card" key={service.id}>
                  <img
                    src={service.coverImage ? serviceImage(service, service.coverImage) : "/images/magie-interior.webp"}
                    alt={typeof service.coverImage === "object" ? service.coverImage?.alt || "" : ""}
                    loading="lazy"
                  />
                  <div>
                    <h3><Link href={servicePath(locale, service.slug || "")}>{service.title}</Link></h3>
                    {service.summary && <p>{service.summary}</p>}
                    <Link className="magie-home__section-link" href={servicePath(locale, service.slug || "")}>
                      {t.serviceRead} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </section></Reveal>
      )}

      <Reveal><section data-reveal-item className="magie-home__sectors magie-home__section" aria-labelledby="home-sectors-heading">
        <div className="magie-home__section-heading">
          <div>
            <p className="magie-home__eyebrow">{t.services}</p>
            <h2 id="home-sectors-heading">{sectorsTitle}</h2>
            <p>{sectorsIntro}</p>
          </div>
        </div>
        <div className="magie-home__sectors-grid">
          {sectors.map((sector) => (
            <article data-reveal-item key={sector.title} className="magie-home__sector-card">
              <span className="magie-home__sector-tag">{sector.tag}</span>
              <h3>{sector.title}</h3>
              <p>{sector.description}</p>
            </article>
          ))}
        </div>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__why magie-home__section" aria-labelledby="home-why-heading">
        <div className="magie-home__why-intro">
          <p className="magie-home__eyebrow">{whyEyebrow}</p>
          <h2 id="home-why-heading">{whyTitle}</h2>
          <p>{whyText}</p>
          <Link href={`/${locale}/${whySegments[locale]}`}>{whyEyebrow} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span></Link>
        </div>
        <div className="magie-home__qualities">
          {qualities.map((quality) => (
            <article data-reveal-item key={quality.title}>
              <span aria-hidden="true"><SiteIcon name="check" /></span>
              <div><h3>{quality.title}</h3><p>{quality.text}</p></div>
            </article>
          ))}
        </div>
      </section></Reveal>

      {featuredProjects.length > 0 && (
        <Reveal><section data-reveal-item className="magie-home__section" aria-labelledby="home-projects-heading">
          <div className="magie-home__section-heading">
            <div>
              <p className="magie-home__eyebrow">{t.projects}</p>
              <h2 id="home-projects-heading">{t.completedProjects}</h2>
              <p>{projectText}</p>
            </div>
            <Link className="magie-home__section-link" href={`/${locale}/${projectSegments[locale]}`}>{t.projectsTitle} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span></Link>
          </div>
          <div className="magie-home__projects-showcase">
            {featuredProjects.map((project) => {
              const photo = project.gallery?.[0];
              return (
                <article data-reveal-item className="magie-home__project-blob-card" key={project.id}>
                  {photo && (
                    <div className="magie-home__project-blob-media">
                      <img
                        src={`/media/trabajos/${project.id}?media=${typeof photo === "object" ? photo.id : photo}`}
                        alt={typeof photo === "object" ? photo.alt : ""}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="magie-home__project-blob-copy">
                    <h3>
                      <Link href={`/${locale}/${projectSegments[locale]}`}>{project.title}</Link>
                    </h3>
                    {project.summary && <p>{project.summary}</p>}
                    <Link className="magie-home__section-link" href={`/${locale}/${projectSegments[locale]}`}>
                      {t.projectsTitle} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="magie-home__projects-more">
            <Link className="magie-home__button magie-home__button--projects" href={`/${locale}/${projectSegments[locale]}`}>
              {allProjectsLabel} <span aria-hidden="true"><SiteIcon name="arrow-right" /></span>
            </Link>
          </div>
        </section></Reveal>
      )}

      <Reveal><section data-reveal-item className="magie-home__testimonials magie-home__section" aria-labelledby="home-testimonials-heading">
        <div className="magie-home__section-heading">
          <div>
            <p className="magie-home__eyebrow">{t.about}</p>
            <h2 id="home-testimonials-heading">{testimonialsTitle}</h2>
            <p>{testimonialsIntro}</p>
          </div>
        </div>
        <div className="magie-home__testimonials-grid">
          {testimonials.map((item) => (
            <article data-reveal-item key={item.name} className="magie-home__testimonial-card">
              <div className="magie-home__testimonial-stars" aria-label={`${item.rating} / 5`}>
                {Array.from({ length: item.rating }).map((_, i) => (
                  <span key={i} className="magie-home__testimonial-star" aria-hidden="true"><SiteIcon name="star" /></span>
                ))}
              </div>
              <blockquote className="magie-home__testimonial-quote">
                &ldquo;{item.text}&rdquo;
              </blockquote>
              <div className="magie-home__testimonial-author">
                <strong>{item.name}</strong>
                <span>{item.role} &bull; {item.location}</span>
              </div>
            </article>
          ))}
        </div>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__process magie-home__section" aria-labelledby="home-process-heading">
        <p className="magie-home__eyebrow">{processEyebrow}</p>
        <h2 id="home-process-heading">{processTitle}</h2>
        <ol>
          {steps.map((step) => (
            <li data-reveal-item key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__coverage-guarantee magie-home__section" aria-labelledby="home-coverage-heading">
        <div className="magie-home__coverage-guarantee-grid">
          <div className="magie-home__coverage-block">
            <p className="magie-home__eyebrow">{coverageTitle}</p>
            <h2 id="home-coverage-heading">{coverageTitle}</h2>
            <p className="magie-home__coverage-intro">{coverageIntro}</p>
            <div className="magie-home__cantons-list">
              {cantons.map((canton) => (
                <span key={canton} className="magie-home__canton-pill">
                  {canton}
                </span>
              ))}
            </div>
          </div>
          <div className="magie-home__guarantee-card">
            <div className="magie-home__guarantee-badge" aria-hidden="true"><SiteIcon name="check" /></div>
            <h3>{guaranteeTitle}</h3>
            <p>{guaranteeText}</p>
            {quoteButton()}
          </div>
        </div>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__section magie-home__contact" aria-labelledby="contact-form-title">
        <ContactForm
          copy={contactData.copy}
          channel={contactData.channel}
          destination={contactData.destination}
        />
      </section></Reveal>
    </main>
  );
}
