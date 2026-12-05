import PageText from '@/components/visual-editor/PageText'
import PageHeroImage,{PageImageButton} from '@/components/visual-editor/PageHeroImage'
import {getHomeCopy,getHomeUI,cleanHomeContent} from '@/lib/home-content'
import type {Page} from '@/payload-types'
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

export default async function HomePage({ locale, pageOverride, visualEditor=false }: { locale: Locale; pageOverride?:Page; visualEditor?:boolean }) {
  const payload = await getPayload({ config });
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
  const page = pageOverride || (selectedPage?.title ? selectedPage : undefined);
  const copy=getHomeCopy(locale,page?.homeContent);
  const t=getHomeUI(locale,page?.homeContent);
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
  const heroHeadline = Object.hasOwn(cleanHomeContent(page?.homeContent),"headline") ? copy.headline : pageTitleIsDefault ? copy.headline : page!.title;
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
        <PageText path="homeContent.ui.quoteShort" value={t.quoteShort} label="Texto del enlace"/> <span aria-hidden="true">↗</span>
      </a>
    ) : (
      <Link className="magie-home__button magie-home__button--primary" href={contactHref}>
        <PageText path="homeContent.ui.quoteShort" value={t.quoteShort} label="Texto del enlace"/> <span aria-hidden="true">→</span>
      </Link>
    );
  }

  return (
    <main className="magie-home">
      <section className="magie-home__hero">
        {visualEditor ? <div className="magie-home__hero-media"><PageHeroImage editButton={false} src={heroSrc} alt="" loading="eager" variant="hero" /></div> : <HeroVideo poster={heroSrc} />}
        <PageImageButton/>
        <div className="magie-home__hero-copy">
          <p className="magie-home__brand">{companyName}</p>
          <PageText as="h1" path="homeContent.headline" value={heroHeadline} label="Título de Inicio" headline multiline/>
          <PageText as="p" path="homeContent.intro" value={copy.intro} label="Texto de Inicio" multiline/>
          <div className="magie-home__actions">
            {quoteButton()}
            <Link className="magie-home__button" href={catalogHref}><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></Link>
          </div>
        </div>
        <div className="magie-home__hero-seal" aria-hidden="true">
          <span>MAGIE</span>
          <strong><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></strong>
        </div>
        <a className="magie-home__scroll" href="#home-about-heading" aria-label={t.about}>
          <span aria-hidden="true">↓</span>
        </a>
      </section>

      <Reveal><section data-reveal-item className="magie-purpose magie-home__section" aria-labelledby="home-purpose-heading">
        <div className="magie-home__section-heading">
          <div>
            <PageText as="p" className="magie-home__eyebrow" path="homeContent.purpose.eyebrow" value={copy.purpose.eyebrow} label="Texto de Inicio" multiline/>
            <PageText as="h2" id="home-purpose-heading" path="homeContent.purpose.title" value={copy.purpose.title} label="Texto de Inicio" multiline/>
            <PageText as="p" className="magie-purpose__intro" path="homeContent.purpose.intro" value={copy.purpose.intro} label="Texto de Inicio" multiline/>
          </div>
          <Link className="magie-home__section-link" href={`/${locale}/${aboutSegments[locale]}`}><PageText path="homeContent.ui.about" value={t.about} label="Texto del enlace"/> <span aria-hidden="true">→</span></Link>
        </div>

        <div className="magie-purpose__grid">
          <div className="magie-purpose__card magie-purpose__card--mission">
            <PageText as="span" className="magie-purpose__card-tag" path="homeContent.purpose.missionTitle" value={copy.purpose.missionTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="homeContent.purpose.missionText" value={copy.purpose.missionText} label="Texto de Inicio" multiline/>
          </div>
          <div className="magie-purpose__card magie-purpose__card--vision">
            <PageText as="span" className="magie-purpose__card-tag" path="homeContent.purpose.visionTitle" value={copy.purpose.visionTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="homeContent.purpose.visionText" value={copy.purpose.visionText} label="Texto de Inicio" multiline/>
          </div>
        </div>

        <div className="magie-purpose__pillars">
          {copy.purpose.pillars.map((pillar, index) => (
            <div key={pillar.title} className="magie-purpose__pillar">
              <span className="magie-purpose__pillar-check" aria-hidden="true">✓</span>
              <div>
                <strong><PageText path={`homeContent.purpose.pillars.${index}.title`} value={pillar.title} label="Nombre del testimonio" multiline/></strong>
                <PageText as="p" path={`homeContent.purpose.pillars.${index}.text`} value={pillar.text} label="Texto de Inicio" multiline/>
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
              <p className="magie-home__eyebrow"><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></p>
              <PageText as="h2" id="home-services-heading" path="homeContent.serviceTitle" value={copy.serviceTitle} label="Texto de Inicio" multiline/>
            </div>
            <Link className="magie-home__section-link" href={catalog}><PageText path="homeContent.ui.allServices" value={t.allServices} label="Texto del enlace"/> <span aria-hidden="true">→</span></Link>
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
                      <PageText path="homeContent.ui.serviceRead" value={t.serviceRead} label="Texto del enlace"/> <span aria-hidden="true">→</span>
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
            <p className="magie-home__eyebrow"><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></p>
            <PageText as="h2" id="home-sectors-heading" path="homeContent.sectorsTitle" value={copy.sectorsTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="homeContent.sectorsIntro" value={copy.sectorsIntro} label="Texto de Inicio" multiline/>
          </div>
        </div>
        <div className="magie-home__sectors-grid">
          {copy.sectors.map((sector, index) => (
            <article data-reveal-item key={sector.title} className="magie-home__sector-card">
              <PageText as="span" className="magie-home__sector-tag" path={`homeContent.sectors.${index}.tag`} value={sector.tag} label="Texto de Inicio" multiline/>
              <PageText as="h3" path={`homeContent.sectors.${index}.title`} value={sector.title} label="Texto de Inicio" multiline/>
              <PageText as="p" path={`homeContent.sectors.${index}.description`} value={sector.description} label="Texto de Inicio" multiline/>
            </article>
          ))}
        </div>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__why magie-home__section" aria-labelledby="home-why-heading">
        <div className="magie-home__why-intro">
          <PageText as="p" className="magie-home__eyebrow" path="homeContent.why" value={copy.why} label="Texto de Inicio" multiline/>
          <PageText as="h2" id="home-why-heading" path="homeContent.whyTitle" value={copy.whyTitle} label="Texto de Inicio" multiline/>
          <PageText as="p" path="homeContent.whyText" value={copy.whyText} label="Texto de Inicio" multiline/>
          <Link href={`/${locale}/${whySegments[locale]}`}><PageText path="homeContent.why" value={copy.why} label="Enlace ¿Por qué elegirnos?"/> <span aria-hidden="true">→</span></Link>
        </div>
        <div className="magie-home__qualities">
          {copy.qualities.map((quality, index) => (
            <article data-reveal-item key={quality.title}>
              <span aria-hidden="true">✓</span>
              <div><PageText as="h3" path={`homeContent.qualities.${index}.title`} value={quality.title} label="Texto de Inicio" multiline/><PageText as="p" path={`homeContent.qualities.${index}.text`} value={quality.text} label="Texto de Inicio" multiline/></div>
            </article>
          ))}
        </div>
      </section></Reveal>

      {featuredProjects.length > 0 && (
        <Reveal><section data-reveal-item className="magie-home__section" aria-labelledby="home-projects-heading">
          <div className="magie-home__section-heading">
            <div>
              <p className="magie-home__eyebrow"><PageText path="homeContent.ui.projects" value={t.projects} label="Texto del enlace"/></p>
              <h2 id="home-projects-heading"><PageText path="homeContent.ui.completedProjects" value={t.completedProjects} label="Texto del enlace"/></h2>
              <PageText as="p" path="homeContent.projectText" value={copy.projectText} label="Texto de Inicio" multiline/>
            </div>
            <Link className="magie-home__section-link" href={`/${locale}/${projectSegments[locale]}`}><PageText path="homeContent.ui.projectsTitle" value={t.projectsTitle} label="Texto del enlace"/> <span aria-hidden="true">→</span></Link>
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
                      <PageText path="homeContent.ui.projectsTitle" value={t.projectsTitle} label="Texto del enlace"/> <span aria-hidden="true">→</span>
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
            <p className="magie-home__eyebrow"><PageText path="homeContent.ui.about" value={t.about} label="Texto del enlace"/></p>
            <PageText as="h2" id="home-testimonials-heading" path="homeContent.testimonialsTitle" value={copy.testimonialsTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="homeContent.testimonialsIntro" value={copy.testimonialsIntro} label="Texto de Inicio" multiline/>
          </div>
        </div>
        <div className="magie-home__testimonials-grid">
          {copy.testimonials.map((item, index) => (
            <article data-reveal-item key={item.name} className="magie-home__testimonial-card">
              <div className="magie-home__testimonial-stars" aria-label={`${item.rating} / 5`}>
                {Array.from({ length: item.rating }).map((_, i) => (
                  <span key={i} className="magie-home__testimonial-star" aria-hidden="true">★</span>
                ))}
              </div>
              <blockquote className="magie-home__testimonial-quote">
                &ldquo;<PageText path={`homeContent.testimonials.${index}.text`} value={item.text} label="Texto del testimonio" multiline/>&rdquo;
              </blockquote>
              <div className="magie-home__testimonial-author">
                <strong><PageText path={`homeContent.testimonials.${index}.name`} value={item.name} label="Nombre del testimonio" multiline/></strong>
                <span><PageText path={`homeContent.testimonials.${index}.role`} value={item.role} label="Cargo del testimonio"/> &bull; <PageText path={`homeContent.testimonials.${index}.location`} value={item.location} label="Lugar del testimonio"/></span>
              </div>
            </article>
          ))}
        </div>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__process magie-home__section" aria-labelledby="home-process-heading">
        <PageText as="p" className="magie-home__eyebrow" path="homeContent.process" value={copy.process} label="Texto de Inicio" multiline/>
        <PageText as="h2" id="home-process-heading" path="homeContent.processTitle" value={copy.processTitle} label="Texto de Inicio" multiline/>
        <ol>
          {copy.steps.map((step, index) => (
            <li data-reveal-item key={step.title}><PageText as="h3" path={`homeContent.steps.${index}.title`} value={step.title} label="Texto de Inicio" multiline/><PageText as="p" path={`homeContent.steps.${index}.text`} value={step.text} label="Texto de Inicio" multiline/></li>
          ))}
        </ol>
      </section></Reveal>

      <Reveal><section data-reveal-item className="magie-home__coverage-guarantee magie-home__section" aria-labelledby="home-coverage-heading">
        <div className="magie-home__coverage-guarantee-grid">
          <div className="magie-home__coverage-block">
            <PageText as="p" className="magie-home__eyebrow" path="homeContent.coverageTitle" value={copy.coverageTitle} label="Texto de Inicio" multiline/>
            <PageText as="h2" id="home-coverage-heading" path="homeContent.coverageTitle" value={copy.coverageTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" className="magie-home__coverage-intro" path="homeContent.coverageIntro" value={copy.coverageIntro} label="Texto de Inicio" multiline/>
            <div className="magie-home__cantons-list">
              {copy.cantons.map((canton, index) => (
                <span key={canton} className="magie-home__canton-pill">
                  <PageText path={`homeContent.cantons.${index}`} value={canton} label="Zona atendida"/>
                </span>
              ))}
            </div>
          </div>
          <div className="magie-home__guarantee-card">
            <div className="magie-home__guarantee-badge" aria-hidden="true">✓</div>
            <PageText as="h3" path="homeContent.guaranteeTitle" value={copy.guaranteeTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="homeContent.guaranteeText" value={copy.guaranteeText} label="Texto de Inicio" multiline/>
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
