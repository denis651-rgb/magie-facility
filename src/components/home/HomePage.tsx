import { RichText } from "@payloadcms/richtext-lexical/react";
import config from "@payload-config";
import Link from "next/link";
import { getPayload } from "payload";

import ServiceCatalog from "@/components/services/ServiceCatalog";
import HeroVideo from "./HeroVideo";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { aboutSegments, contactSegments, projectSegments, servicePath, whySegments } from "@/lib/menu-routes";
import { publicCatalogPath } from "@/lib/public-pages";
import { serviceImage } from "@/lib/public-services";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { homeCopy } from "./copy";
import BeforeAfterSlider from "./BeforeAfterSlider";
import HomeQuoteForm from "./HomeQuoteForm";
import Reveal from "./Reveal";
import "./home.css";

export default async function HomePage({ locale }: { locale: Locale }) {
  const payload = await getPayload({ config });
  const t = publicMessages[locale];
  const copy = homeCopy[locale];
  const scope = { locale, fallbackLocale: false, overrideAccess: true } as const;
  const published = { _status: { equals: "published" } };
  const [navigation, company, services, projects, catalog] = await Promise.all([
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
  ]);
  const selected = navigation.homePage;
  const homeID = typeof selected === "object" ? selected?.id : selected;
  const pages = homeID
    ? await payload.find({
        collection: "pages",
        ...scope,
        draft: false,
        depth: 1,
        limit: 1,
        where: { ...published, id: { equals: homeID } },
      })
    : undefined;
  const selectedPage = pages?.docs[0];
  const page = selectedPage?.title ? selectedPage : undefined;
  const selectedImage = page?.heroImage;
  const image = selectedImage && typeof selectedImage === "object" &&
    typeof company.logo === "object" && company.logo?.id === selectedImage.id
    ? undefined
    : selectedImage;
  const imageID = typeof image === "object" ? image?.id : image;
  const heroSrc = imageID && page
    ? `/media/paginas/${page.id}?media=${imageID}`
    : "/images/magie-cleaning.webp";
  const pageTitleIsDefault = !page?.title || /^(inicio|home|startseite|accueil)(?:\s*[|:–-].*)?$/i.test(page.title.trim());
  const heroHeadline = pageTitleIsDefault ? copy.headline : page.title!;
  const headlineSplit = heroHeadline.lastIndexOf(". ");
  const headlineLead = headlineSplit > 0 ? heroHeadline.slice(0, headlineSplit + 1) : heroHeadline;
  const headlineAccent = headlineSplit > 0 ? heroHeadline.slice(headlineSplit + 2) : "";
  const companyName = company.tradeName || "MAGIE Facility Service C&D";
  const phone = (company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const quote = /^[1-9]\d{6,14}$/.test(phone) ? buildWhatsAppUrl(phone, t.quoteMessage) : undefined;
  const contactHref = `/${locale}/${contactSegments[locale]}`;
  const catalogHref = page?.showServices ? "#home-services" : catalog;
  const featuredServices = services.docs.filter((service) => service.title && service.slug).slice(0, 3);
  const featuredProjects = projects.docs.filter((project) => project.title).slice(0, 6);

  function quoteButton() {
    return quote ? (
      <a className="magie-home__button magie-home__button--primary" href={quote} target="_blank" rel="noopener noreferrer">
        {t.quoteShort} <span aria-hidden="true">↗</span>
      </a>
    ) : (
      <Link className="magie-home__button magie-home__button--primary" href={contactHref}>
        {t.quoteShort} <span aria-hidden="true">→</span>
      </Link>
    );
  }

  return (
    <main className="magie-home">
      <section className="magie-home__hero">
        <HeroVideo poster={heroSrc} />
        <div className="magie-home__hero-copy">
          <p className="magie-home__brand">{companyName}</p>
          <h1>
            <span>{headlineLead}</span>
            {headlineAccent && <em>{headlineAccent}</em>}
          </h1>
          <p>{copy.intro}</p>
          <div className="magie-home__actions">
            {quoteButton()}
            <Link className="magie-home__button" href={catalogHref}>{t.services}</Link>
          </div>
        </div>
        <div className="magie-home__hero-seal" aria-hidden="true">
          <span>MAGIE</span>
          <strong>{t.services}</strong>
        </div>
        <a className="magie-home__scroll" href="#home-about-heading" aria-label={t.about}>
          <span aria-hidden="true">↓</span>
        </a>
      </section>

      <Reveal><section data-reveal-item className="magie-purpose magie-home__section" aria-labelledby="home-purpose-heading">
        <div className="magie-home__section-heading">
          <div>
            <p className="magie-home__eyebrow">{copy.purpose.eyebrow}</p>
            <h2 id="home-purpose-heading">{copy.purpose.title}</h2>
            <p className="magie-purpose__intro">{copy.purpose.intro}</p>
          </div>
          <Link className="magie-home__section-link" href={`/${locale}/${aboutSegments[locale]}`}>{t.about} <span aria-hidden="true">→</span></Link>
        </div>

        <div className="magie-purpose__grid">
          <div className="magie-purpose__card magie-purpose__card--mission">
            <span className="magie-purpose__card-tag">{copy.purpose.missionTitle}</span>
            <p>{copy.purpose.missionText}</p>
          </div>
          <div className="magie-purpose__card magie-purpose__card--vision">
            <span className="magie-purpose__card-tag">{copy.purpose.visionTitle}</span>
            <p>{copy.purpose.visionText}</p>
          </div>
        </div>

        <div className="magie-purpose__pillars">
          {copy.purpose.pillars.map((pillar) => (
            <div key={pillar.title} className="magie-purpose__pillar">
              <span className="magie-purpose__pillar-check" aria-hidden="true">✓</span>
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
          eyebrow={copy.compare.eyebrow}
          title={copy.compare.title}
          intro={copy.compare.intro}
          beforeLabel={copy.compare.beforeLabel}
          afterLabel={copy.compare.afterLabel}
          items={copy.compare.items}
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
              <h2 id="home-services-heading">{copy.serviceTitle}</h2>
            </div>
            <Link className="magie-home__section-link" href={catalog}>{t.allServices} <span aria-hidden="true">→</span></Link>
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
                      {t.serviceRead} <span aria-hidden="true">→</span>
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
            <h2 id="home-sectors-heading">{copy.sectorsTitle}</h2>
            <p>{copy.sectorsIntro}</p>
          </div>
        </div>
        <div className="magie-home__sectors-grid">
          {copy.sectors.map((sector) => (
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
          <p className="magie-home__eyebrow">{copy.why}</p>
          <h2 id="home-why-heading">{copy.whyTitle}</h2>
          <p>{copy.whyText}</p>
          <Link href={`/${locale}/${whySegments[locale]}`}>{copy.why} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="magie-home__qualities">
          {copy.qualities.map((quality) => (
            <article data-reveal-item key={quality.title}>
              <span aria-hidden="true">✓</span>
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
              <p>{copy.projectText}</p>
            </div>
            <Link className="magie-home__section-link" href={`/${locale}/${projectSegments[locale]}`}>{t.projectsTitle} <span aria-hidden="true">→</span></Link>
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
                      {t.projectsTitle} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section></Reveal>
      )}

      <Reveal><section data-reveal-item className="magie-home__testimonials magie-home__section" aria-labelledby="home-testimonials-heading">
        <div className="magie-home__section-heading">
          <div>
            <p className="magie-home__eyebrow">{t.about}</p>
            <h2 id="home-testimonials-heading">{copy.testimonialsTitle}</h2>
            <p>{copy.testimonialsIntro}</p>
          </div>
        </div>
        <div className="magie-home__testimonials-grid">
          {copy.testimonials.map((item) => (
            <article data-reveal-item key={item.name} className="magie-home__testimonial-card">
              <div className="magie-home__testimonial-stars" aria-label={`${item.rating} / 5`}>
                {Array.from({ length: item.rating }).map((_, i) => (
                  <span key={i} className="magie-home__testimonial-star" aria-hidden="true">★</span>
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
        <p className="magie-home__eyebrow">{copy.process}</p>
        <h2 id="home-process-heading">{copy.processTitle}</h2>
        <ol>
          {copy.steps.map((step) => (
            <li data-reveal-item key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__coverage-guarantee magie-home__section" aria-labelledby="home-coverage-heading">
        <div className="magie-home__coverage-guarantee-grid">
          <div className="magie-home__coverage-block">
            <p className="magie-home__eyebrow">{copy.coverageTitle}</p>
            <h2 id="home-coverage-heading">{copy.coverageTitle}</h2>
            <p className="magie-home__coverage-intro">{copy.coverageIntro}</p>
            <div className="magie-home__cantons-list">
              {copy.cantons.map((canton) => (
                <span key={canton} className="magie-home__canton-pill">
                  {canton}
                </span>
              ))}
            </div>
          </div>
          <div className="magie-home__guarantee-card">
            <div className="magie-home__guarantee-badge" aria-hidden="true">✓</div>
            <h3>{copy.guaranteeTitle}</h3>
            <p>{copy.guaranteeText}</p>
            {quoteButton()}
          </div>
        </div>
      </section></Reveal>

      <Reveal><div data-reveal-item className="magie-home__section">
        <HomeQuoteForm
          locale={locale}
          phone={phone}
          copy={copy.quoteForm}
        />
      </div></Reveal>
    </main>
  );
}
