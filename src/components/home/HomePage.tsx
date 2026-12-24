import PublicImage from "@/components/layout/PublicImage";
import SiteIcon from "@/components/ui/SiteIcon";
import PageTypographyScope from "@/components/layout/PageTypographyScope";
import PageTextBase from '@/components/visual-editor/PageText'
import type {ComponentProps} from 'react'
import PageControl from '@/components/visual-editor/PageControl'
import HomeBannerVideo from '@/components/visual-editor/HomeBannerVideo'
import {getHomeUI} from '@/lib/home-content'
import config from "@payload-config";
import Link from "next/link";
import { getPayload } from "payload";

import ServiceCatalog from "@/components/services/ServiceCatalog";
import ServiceCardText from "@/components/services/ServiceCardText";
import { catalogIcon, catalogTone } from "@/components/services/catalog-visuals";
import { catalogMessages } from "@/i18n/catalog-messages";
import HeroVideo from "./HeroVideo";
import HeroHeadline from "./HeroHeadline";
import LightRays from "./react-bits/LightRays";
import type { Locale } from "@/i18n/config";
import type { Media, Page } from "@/payload-types";
import { pageImageURL, type VersionPreviewPage } from "@/lib/page-preview-media";
import { homeVideoFileUrl } from "@/lib/page-banner-media";
import { aboutSegments, contactSegments, projectSegments, servicePath, whySegments } from "@/lib/menu-routes";
import { publicCatalogPath } from "@/lib/public-pages";
import { serviceImage } from "@/lib/public-services";
import { mediaFramingStyle } from "@/lib/desktop-framing";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ContactForm from "@/components/contact/ContactForm";
import { contactSectionData } from "@/components/contact/ContactPage";
import "@/components/contact/contact.css";
import ProjectCardView from "@/components/portfolio/ProjectCardView";
import { projectCardLabels } from "@/lib/project-card";
import { homeCopy } from "./copy";
import BeforeAfterSlider from "./BeforeAfterSlider";
import "./home.css";

export default async function HomePage({ locale, page: passedPage, pageOverride, visualEditor=false }: { locale: Locale; page?: Page; pageOverride?:Page; visualEditor?:boolean }) {
  const payload = await getPayload({ config });
  const copy = homeCopy[locale];
  const scope = { locale, fallbackLocale: false, overrideAccess: true } as const;
  const published = { _status: { equals: "published" } };
  const [navigation, company, services, projects, catalog, contactData, aboutPages, serviceCategories] = await Promise.all([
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
    payload.find({
      collection: "service-categories",
      ...scope,
      overrideAccess: true,
      depth: 1,
      pagination: false,
      where: { active: { equals: true } },
      sort: "sortOrder",
    }),
  ]);
  const selected = navigation.homePage;
  const homeID = typeof selected === "object" ? selected?.id : selected;
  const pages = !passedPage && !pageOverride && homeID
    ? await payload.find({
        collection: "pages",
        ...scope,
        draft: false,
        depth: 1,
        limit: 1,
        where: { ...published, id: { equals: homeID } },
      })
    : undefined;
  const selectedPage = pageOverride ?? passedPage ?? pages?.docs[0];
  const page = selectedPage?.title ? selectedPage : undefined;
  const h = page?.home?.[0];
  const selectedHeroVideo = h?.heroVideo;
  const selectedHeroVideoID = typeof selectedHeroVideo === "object" && selectedHeroVideo !== null
    ? selectedHeroVideo.id
    : selectedHeroVideo;
  const heroVideoSrc = selectedHeroVideoID && page
    ? (page as VersionPreviewPage).versionPreview && typeof selectedHeroVideo === "object" && selectedHeroVideo?.filename
      ? homeVideoFileUrl(selectedHeroVideo.filename)
      : `/media/inicio/${page.id}?video=${selectedHeroVideoID}&locale=${locale}`
    : undefined;
  const t=getHomeUI(locale,page?.homeContent);
  const pageMediaSrc = (media: number | Media | null | undefined, fallback: string) => {
    const mediaID = typeof media === "object" ? media?.id : media;
    return mediaID && page && media ? pageImageURL(page, media, locale) : fallback;
  };
  const pageTitleIsDefault = !page?.title || /^(inicio|home|startseite|accueil)(?:\s*[|:–-].*)?$/i.test(page.title.trim());
  const heroHeadline = h?.headline || (pageTitleIsDefault ? copy.headline : page.title!);
  const headlineSplit=heroHeadline.lastIndexOf(". ");
  const headlineLead=headlineSplit >= 0 ? heroHeadline.slice(0,headlineSplit+1) : heroHeadline;
  const headlineAccent=headlineSplit >= 0 ? heroHeadline.slice(headlineSplit+2) : "";
  const heroIntro = h?.intro || copy.intro;
  const defaults:Record<string,string>={headline:pageTitleIsDefault?copy.headline:page!.title,intro:copy.intro,purposeEyebrow:copy.purpose.eyebrow,purposeTitle:copy.purpose.title,purposeIntro:copy.purpose.intro,missionTitle:copy.purpose.missionTitle,missionText:copy.purpose.missionText,visionTitle:copy.purpose.visionTitle,visionText:copy.purpose.visionText,serviceTitle:copy.serviceTitle,sectorsTitle:copy.sectorsTitle,sectorsIntro:copy.sectorsIntro,whyEyebrow:copy.why,whyTitle:copy.whyTitle,whyText:copy.whyText,projectText:copy.projectText,testimonialsTitle:copy.testimonialsTitle,testimonialsIntro:copy.testimonialsIntro,processEyebrow:copy.process,processTitle:copy.processTitle,coverageTitle:copy.coverageTitle,coverageIntro:copy.coverageIntro,guaranteeTitle:copy.guaranteeTitle,guaranteeText:copy.guaranteeText};
  function PageText(props:ComponentProps<typeof PageTextBase>){return <PageTextBase {...props} fallback={props.path.startsWith('home.0.')?defaults[props.path.slice(7)]:undefined}/>}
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
  const sectorsTitle = h?.sectorsTitle?.trim() || copy.sectorsTitle;
  const sectorsIntro = h?.sectorsIntro?.trim() || copy.sectorsIntro;
  const savedSectors = (h?.sectors ?? []).map((sector, index) => ({ sector, index }));
  const visibleSectors = visualEditor ? savedSectors : savedSectors.filter(({ sector }) => sector.title?.trim());
  const sectors = visibleSectors.length
    ? visibleSectors
    : copy.sectors.map((sector, index) => ({ sector, index }));
  const whyEyebrow = h?.whyEyebrow || copy.why;
  const whyTitle = h?.whyTitle || copy.whyTitle;
  const whyText = h?.whyText || copy.whyText;
  const qualities = h?.qualities?.length ? h.qualities : copy.qualities;
  const projectText = h?.projectText || copy.projectText;
  const testimonialsTitle = h?.testimonialsTitle || copy.testimonialsTitle;
  const testimonialsIntro = h?.testimonialsIntro || copy.testimonialsIntro;
  const testimonials = h?.testimonials?.length
    ? h.testimonials.map((item, index) => ({ ...item, rating: Math.min(5, Math.max(1, item.rating ?? 5)) }))
    : copy.testimonials;
  const processEyebrow = h?.processEyebrow || copy.process;
  const processTitle = h?.processTitle || copy.processTitle;
  const steps = h?.steps?.length ? h.steps : copy.steps;
  const coverageTitle = h?.coverageTitle || copy.coverageTitle;
  const coverageIntro = h?.coverageIntro || copy.coverageIntro;
  const cantons = h?.cantons?.length ? h.cantons.map((c) => c.label) : copy.cantons;
  const guaranteeTitle = h?.guaranteeTitle || copy.guaranteeTitle;
  const guaranteeText = h?.guaranteeText || copy.guaranteeText;
  const companyName = company.tradeName || "MAGIE Facility Service C&D";
  const phone = (company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const quote = /^[1-9]\d{6,14}$/.test(phone) ? buildWhatsAppUrl(phone, t.quoteMessage) : undefined;
  const contactHref = `/${locale}/${contactSegments[locale]}`;
  const catalogHref = page?.showServices ? "#home-services" : catalog;
  const availableServices = services.docs.filter((service) => service.title && service.slug);
  const featuredServices = availableServices.filter((service) => service.featured);
  const homeServices = (featuredServices.length ? featuredServices : availableServices).slice(0, 3);
  const catalogT = catalogMessages[locale];
  const categoryServiceCounts = new Map<number, number>();
  for (const service of availableServices) {
    const categoryId = typeof service.category === "object" ? service.category?.id : service.category;
    if (categoryId != null) {
      categoryServiceCounts.set(categoryId, (categoryServiceCounts.get(categoryId) ?? 0) + 1);
    }
  }
  const homeCategories = serviceCategories.docs
    .filter((category) => category.name)
    .map((category, index) => {
      const media = typeof category.image === "object" ? category.image : undefined;
      const mediaId = typeof category.image === "object" ? category.image?.id : category.image;
      return {
        id: category.id,
        name: category.name,
        description: category.description,
        image: mediaId ? `/media/categorias/${category.id}?media=${mediaId}` : undefined,
        imageAlt: media?.alt || category.name,
        imagePosition: `${media?.focalX ?? 50}% ${media?.focalY ?? 50}%`,
        tone: catalogTone(index),
        icon: catalogIcon(index),
        count: categoryServiceCounts.get(category.id) ?? 0,
      };
    });
  const featuredProjects = projects.docs.filter((project) => project.title).slice(0, 3);

  function quoteButton() {
    return quote ? (
      <a className="magie-home__button magie-home__button--primary" href={quote} target="_blank" rel="noopener noreferrer">
        <PageText path="homeContent.ui.quoteShort" value={t.quoteShort} label="Texto del enlace"/> <span className="magie-home__button-icon" aria-hidden="true"><SiteIcon name="arrow-up-right"/></span>
      </a>
    ) : (
      <Link className="magie-home__button magie-home__button--primary" href={contactHref}>
        <PageText path="homeContent.ui.quoteShort" value={t.quoteShort} label="Texto del enlace"/> <span className="magie-home__button-icon" aria-hidden="true"><SiteIcon name="arrow-right"/></span>
      </Link>
    );
  }

  return (
    <PageTypographyScope pageId={page?.id}><main className="magie-home">
      <section className="magie-home__hero">
        {visualEditor ? <HomeBannerVideo /> : <HeroVideo src={heroVideoSrc} />}
        {!visualEditor && <div className="magie-home__hero-light" aria-hidden="true"><LightRays raysOrigin="top-right" raysColor="#a8d98b" raysSpeed={0.32} rayLength={1.3} lightSpread={0.85} raySharpness={0.12} intensity={0.75} maxDevicePixelRatio={0.75} followMouse={false} clickPulse={false} intro={false}/></div>}
        <div className="magie-home__hero-copy">
          <p className="magie-home__brand">{companyName}</p>
          {visualEditor ? <PageText as="h1" path="home.0.headline" value={heroHeadline} label="Título de Inicio" headline multiline/> : <HeroHeadline lead={headlineLead} accent={headlineAccent}/>}
          <PageText as="p" path="home.0.intro" reveal="after-title" value={heroIntro} label="Texto de Inicio" multiline/>
          <div className="magie-home__actions" data-site-reveal="after-title">
            {quoteButton()}
            <Link className="magie-home__button" href={catalogHref}><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></Link>
          </div>
        </div>
        <div className="magie-home__hero-seal" aria-hidden="true">
          <span>MAGIE</span>
          <strong><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></strong>
        </div>
        <a className="magie-home__scroll" href="#home-purpose-heading" aria-label={purpose.title}>
          <span aria-hidden="true"><SiteIcon name="arrow-down" /></span>
        </a>
      </section>

      <div><section className="magie-purpose magie-home__section" aria-labelledby="home-purpose-heading">
        <div className="magie-home__section-heading" data-site-reveal="up">
          <div>
            <PageText as="p" className="magie-home__eyebrow" path="home.0.purposeEyebrow" value={purpose.eyebrow} label="Texto de Inicio" multiline/>
            <PageText as="h2" id="home-purpose-heading" path="home.0.purposeTitle" value={purpose.title} label="Texto de Inicio" multiline/>
            <PageText as="p" className="magie-purpose__intro" path="home.0.purposeIntro" value={purpose.intro} label="Texto de Inicio" multiline/>
          </div>
          <Link className="magie-home__section-link" href={`/${locale}/${aboutSegments[locale]}`}><PageText path="homeContent.ui.about" value={t.about} label="Texto del enlace"/> <span aria-hidden="true"><SiteIcon name="arrow-right"/></span></Link>
        </div>

        <div className="magie-purpose__grid">
          <div className="magie-purpose__card magie-purpose__card--mission" data-site-reveal="left">
            <span className="magie-purpose__card-icon" aria-hidden="true"><SiteIcon name="rocket" /></span>
            <PageText as="h3" path={aboutData?.missionTitle ? "" : "home.0.missionTitle"} value={purpose.missionTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path={aboutData?.mission ? "" : "home.0.missionText"} value={purpose.missionText} label="Texto de Inicio" multiline/>
          </div>
          <div className="magie-purpose__card magie-purpose__card--vision" data-site-reveal="right">
            <span className="magie-purpose__card-icon" aria-hidden="true"><SiteIcon name="lightbulb" /></span>
            <PageText as="h3" path={aboutData?.visionTitle ? "" : "home.0.visionTitle"} value={purpose.visionTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path={aboutData?.vision ? "" : "home.0.visionText"} value={purpose.visionText} label="Texto de Inicio" multiline/>
          </div>
        </div>
        {aboutPages.docs[0] && <PageControl collection="pages" id={aboutPages.docs[0].id} label="Editar misión y visión en Nuestra Empresa"/>}

        <div className="magie-purpose__pillars">
          {purpose.pillars.map((pillar, index) => (
            <div key={pillar.title} className="magie-purpose__pillar" data-site-reveal="stagger">
              <span className="magie-purpose__pillar-check" aria-hidden="true"><SiteIcon name="check" /></span>
              <div>
                <strong><PageText path={`home.0.pillars.${index}.title`} value={pillar.title} label="Texto de tarjeta de Inicio" multiline/></strong>
                <PageText as="p" path={`home.0.pillars.${index}.text`} value={pillar.text} label="Texto de tarjeta de Inicio" multiline/>
              </div>
            </div>
          ))}
        </div>
        <PageControl path="home.0.pillars" label="Administrar los pilares"/>
      </section></div>

      <div><div className="magie-home__section" data-site-reveal="up">
        <BeforeAfterSlider
          locale={locale}
          eyebrow={compare.eyebrow}
          title={compare.title}
          intro={compare.intro}
          beforeLabel={compare.beforeLabel}
          afterLabel={compare.afterLabel}
          items={compare.items}
          defaultItems={copy.compare.items}
        />
      </div></div>

      {page?.showServices ? (
        <div><div id="home-services" className="magie-home__section magie-home__catalog">
          <ServiceCatalog locale={locale} />
        </div></div>
      ) : (
        <div><section id="home-services" className="magie-home__section" aria-labelledby="home-services-heading">
          <div className="magie-home__section-heading" data-site-reveal="up">
            <div>
              <p className="magie-home__eyebrow"><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></p>
              <PageText as="h2" id="home-services-heading" path="home.0.serviceTitle" value={serviceTitle} label="Texto de Inicio" multiline/>
            </div>
            <Link className="magie-home__section-link" href={catalog}><PageText path="homeContent.ui.allServices" value={t.allServices} label="Texto del enlace"/> <span aria-hidden="true"><SiteIcon name="arrow-right"/></span></Link>
          </div>
          {homeCategories.length > 0 ? (
            <div className="magie-home__categories">
              {homeCategories.map((category) => (
                <Link
                  key={category.id}
                  className="magie-home__category"
                  data-catalog-tone={category.tone}
                  href={`${catalog}?categoria=${category.id}#servicios-catalogo`}
                >
                  <span className="magie-home__category-visual">
                    {category.image ? (
                      <img src={category.image} alt={category.imageAlt} style={{ objectPosition: category.imagePosition }} loading="lazy" />
                    ) : (
                      <span className="magie-home__category-placeholder" aria-hidden="true"><SiteIcon name={category.icon} /></span>
                    )}
                  </span>
                  <span className="magie-home__category-body">
                    <strong>{category.name}</strong>
                    <small className="magie-home__category-count">{catalogT.count(category.count)}</small>
                    {category.description && category.description !== category.name && (
                      <span className="magie-home__category-desc">{category.description}</span>
                    )}
                    <small className="magie-home__category-action">{catalogT.filter} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span></small>
                  </span>
                </Link>
              ))}
            </div>
          ) : homeServices.length > 0 ? (
            <div className="magie-home__grid">
              {homeServices.map((service) => (
                <article className="magie-home__card" key={service.id} data-site-reveal="stagger">
                  <span className="magie-home__card-image"><PublicImage sizes="(max-width: 700px) 94vw, 360px"
                    src={service.coverImage ? serviceImage(service, service.coverImage) : "/images/magie-interior.webp"}
                    alt={typeof service.coverImage === "object" ? service.coverImage?.alt || "" : ""}
                    style={mediaFramingStyle(service.coverImage, "circle")}
                    loading="lazy"
                  /></span>
                  <div>
                    <ServiceCardText id={service.id} title={service.title || ""} summary={service.summary} titleClassName="record-text">
                      <h3 className="record-text"><Link href={servicePath(locale, service.slug || "")}>{service.title}</Link></h3>
                      {service.summary && <p className="record-text">{service.summary}</p>}
                    </ServiceCardText>
                    <Link className="magie-home__section-link" href={servicePath(locale, service.slug || "")}>
                      <PageText path="homeContent.ui.serviceRead" value={t.serviceRead} label="Texto del enlace"/> <span aria-hidden="true"><SiteIcon name="arrow-right"/></span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </section></div>
      )}

      <div><section id="home-sectors" className="magie-home__sectors magie-home__section" aria-labelledby="home-sectors-heading">
        <div className="magie-home__section-heading" data-site-reveal="up">
          <div>
            <p className="magie-home__eyebrow"><PageText path="homeContent.ui.services" value={t.services} label="Texto del enlace"/></p>
            <PageText as="h2" id="home-sectors-heading" path="home.0.sectorsTitle" value={sectorsTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="home.0.sectorsIntro" value={sectorsIntro} label="Texto de Inicio" multiline/>
            <p className="magie-home__sectors-also">{({
              es: "También trabajamos en:",
              de: "Wir arbeiten auch in:",
              fr: "Nous intervenons aussi dans :",
              it: "Lavoriamo anche in:",
            } as Record<string,string>)[locale]}</p>
          </div>
        </div>
        <div className="magie-home__sectors-chips" aria-label={({
              es: "Lugares donde trabajamos",
              de: "Orte, an denen wir arbeiten",
              fr: "Lieux où nous intervenons",
              it: "Luoghi in cui lavoriamo",
            } as Record<string,string>)[locale]}>
          {(({
            es: ["Oficinas","Restaurantes","Consultorios","Casas privadas","Gym","Supermercados","Farmacias","Canchas"],
            de: ["Büros","Restaurants","Arztpraxen","Privathäuser","Fitnessstudios","Supermärkte","Apotheken","Sportplätze"],
            fr: ["Bureaux","Restaurants","Cabinets médicaux","Maisons privées","Salles de sport","Supermarchés","Pharmacies","Terrains de sport"],
            it: ["Uffici","Ristoranti","Studi medici","Case private","Palestre","Supermercati","Farmacie","Campi sportivi"],
          } as Record<string,string[]>)[locale] || ["Oficinas","Restaurantes","Consultorios","Casas privadas","Gym","Supermercados","Farmacias","Canchas"]).map((label, i) => (
            <span key={label} className="magie-home__sector-chip">
              <span className="magie-home__sector-chip-icon" aria-hidden="true"><SiteIcon name={(["briefcase","sparkles","shield-check","house-cog","rocket","check","heart","leaf"] as const)[i] as any} /></span>
              <span>{label}</span>
            </span>
          ))}
          <span className="magie-home__sector-chip magie-home__sector-chip--more">{({
            es: "+ y más",
            de: "+ und mehr",
            fr: "+ et plus",
            it: "+ e altro",
          } as Record<string,string>)[locale]}</span>
        </div>
        <div className="magie-home__sectors-grid">
          {sectors.map(({ sector, index }) => (
            <article data-site-reveal="stagger" key={index} className={`magie-home__sector-card magie-home__sector-card--${(index % 4) + 1}`}>
              <div className="magie-home__sector-card-top">
                <span className="magie-home__sector-card-icon" aria-hidden="true"><SiteIcon name={(["briefcase","sparkles","house-cog","leaf"] as const)[index % 4]} /></span>
                <PageText as="span" className="magie-home__sector-tag" path={`home.0.sectors.${index}.tag`} value={sector.tag} label="Texto de tarjeta de Inicio" multiline/>
              </div>
              <PageText as="h3" path={`home.0.sectors.${index}.title`} value={sector.title} label="Texto de tarjeta de Inicio" multiline/>
              <PageText as="p" path={`home.0.sectors.${index}.description`} value={sector.description} label="Texto de tarjeta de Inicio" multiline/>
            </article>
          ))}
        </div>
        <PageControl path="home.0.sectors" label="Administrar sectores"/>
      </section></div>

      <div><section className="magie-home__why magie-home__section" aria-labelledby="home-why-heading">
        <div className="magie-home__why-intro" data-site-reveal="up">
          <PageText as="p" className="magie-home__eyebrow" path="home.0.whyEyebrow" value={whyEyebrow} label="Texto de Inicio" multiline/>
          <PageText as="h2" id="home-why-heading" path="home.0.whyTitle" value={whyTitle} label="Texto de Inicio" multiline/>
          <PageText as="p" path="home.0.whyText" value={whyText} label="Texto de Inicio" multiline/>
          <Link href={`/${locale}/${whySegments[locale]}`}><PageText path="home.0.whyEyebrow" value={whyEyebrow} label="Enlace ¿Por qué elegirnos?"/> <span aria-hidden="true"><SiteIcon name="arrow-right"/></span></Link>
        </div>
        <div className="magie-home__qualities">
          {qualities.map((quality, index) => (
            <article data-site-reveal="stagger" key={quality.title}>
              <span aria-hidden="true"><SiteIcon name="check"/></span>
              <div><PageText as="h3" path={`home.0.qualities.${index}.title`} value={quality.title} label="Texto de tarjeta de Inicio" multiline/><PageText as="p" path={`home.0.qualities.${index}.text`} value={quality.text} label="Texto de tarjeta de Inicio" multiline/></div>
            </article>
          ))}
        </div>
        <PageControl path="home.0.qualities" label="Administrar ventajas"/>
      </section></div>

      {featuredProjects.length > 0 && (
        <div><section className="magie-home__section" aria-labelledby="home-projects-heading">
          <div className="magie-home__section-heading" data-site-reveal="up">
            <div>
              <p className="magie-home__eyebrow"><PageText path="homeContent.ui.projects" value={t.projects} label="Texto del enlace"/></p>
              <h2 id="home-projects-heading"><PageText path="homeContent.ui.completedProjects" value={t.completedProjects} label="Texto del enlace"/></h2>
              <PageText as="p" path="home.0.projectText" value={projectText} label="Texto de Inicio" multiline/>
            </div>
            <Link className="magie-home__section-link" href={`/${locale}/${projectSegments[locale]}`}><PageText path="homeContent.ui.projectsTitle" value={t.projectsTitle} label="Texto del enlace"/> <span aria-hidden="true"><SiteIcon name="arrow-right"/></span></Link>
          </div>
          <div className="portfolio-projects magie-home__featured-projects">
            {featuredProjects.map((project) => (
              <ProjectCardView
                key={project.id}
                project={project}
                locale={locale}
                whatsapp={company.whatsapp || ""}
                labels={projectCardLabels(locale)}
              />
            ))}
          </div>
          <div className="magie-home__projects-more">
            <Link className="magie-home__button magie-home__button--projects" href={`/${locale}/${projectSegments[locale]}`}>
              <PageText path="homeContent.ui.allProjects" value={t.allProjects} label="Enlace para ver todos los trabajos"/> <span aria-hidden="true"><SiteIcon name="arrow-right"/></span>
            </Link>
          </div>
        </section></div>
      )}

      <div><section className="magie-home__testimonials magie-home__section" aria-labelledby="home-testimonials-heading">
        <div className="magie-home__section-heading" data-site-reveal="up">
          <div>
            <p className="magie-home__eyebrow"><PageText path="homeContent.ui.about" value={t.about} label="Texto del enlace"/></p>
            <PageText as="h2" id="home-testimonials-heading" path="home.0.testimonialsTitle" value={testimonialsTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="home.0.testimonialsIntro" value={testimonialsIntro} label="Texto de Inicio" multiline/>
          </div>
        </div>
        <div className="magie-home__testimonials-grid">
          {testimonials.map((item, index) => {
            const initials = item.name
              .split(/\s+/)
              .map((part) => part.replace(/[^\p{L}]/gu, "").charAt(0))
              .filter(Boolean)
              .slice(0, 2)
              .join("")
              .toUpperCase();
            return (
              <article key={`${item.name}-${index}`} className="magie-home__testimonial-card" data-site-reveal="stagger">
                <div className="magie-home__testimonial-stars" aria-label={`${item.rating} / 5`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <span key={i} className="magie-home__testimonial-star" aria-hidden="true"><SiteIcon name="star" /></span>
                  ))}
                </div>
                <blockquote className="magie-home__testimonial-quote">
                  &ldquo;<PageText path={`home.0.testimonials.${index}.text`} value={item.text} label="Testimonio" multiline/>&rdquo;
                </blockquote>
                <div className="magie-home__testimonial-author">
                  <span className="magie-home__testimonial-avatar" aria-hidden="true">{initials}</span>
                  <div className="magie-home__testimonial-person">
                    <strong><PageText path={`home.0.testimonials.${index}.name`} value={item.name} label="Texto de tarjeta de Inicio" multiline/></strong>
                    <span><PageText path={`home.0.testimonials.${index}.role`} value={item.role} label="Cargo del testimonio"/> &bull; <PageText path={`home.0.testimonials.${index}.location`} value={item.location} label="Lugar del testimonio"/></span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <PageControl path="home.0.testimonials" label="Administrar testimonios y valoraciones"/>
      </section></div>

      <div><section className="magie-home__process magie-home__section" aria-labelledby="home-process-heading">
        <PageText as="p" className="magie-home__eyebrow" path="home.0.processEyebrow" value={processEyebrow} label="Texto de Inicio" multiline/>
        <PageText as="h2" id="home-process-heading" reveal="up" path="home.0.processTitle" value={processTitle} label="Texto de Inicio" multiline/>
        <ol>
          {steps.map((step, index) => {
            const isGuarantee = index === 2;
            return (
              <li data-site-reveal="stagger" key={step.title} className={isGuarantee ? "magie-home__process-step magie-home__process-step--guaranteed" : "magie-home__process-step"}>
                <PageText as="h3" path={`home.0.steps.${index}.title`} value={step.title} label="Texto de tarjeta de Inicio" multiline/>
                <PageText as="p" path={`home.0.steps.${index}.text`} value={step.text} label="Texto de tarjeta de Inicio" multiline/>
                {isGuarantee ? <span className="magie-home__process-guarantee-badge"><SiteIcon name="shield-check" /> 100% GARANTIZADO</span> : null}
              </li>
            );
          })}
        </ol>
        <PageControl path="home.0.steps" label="Administrar pasos del servicio"/>
      </section></div>

      <div><section className="magie-home__coverage-guarantee magie-home__section" aria-labelledby="home-coverage-heading">
        <div className="magie-home__coverage-guarantee-grid">
          <div className="magie-home__coverage-block" data-site-reveal="left">
            <PageText as="p" className="magie-home__eyebrow" path="home.0.coverageTitle" value={coverageTitle} label="Texto de Inicio" multiline/>
            <PageText as="h2" id="home-coverage-heading" path="home.0.coverageTitle" value={coverageTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" className="magie-home__coverage-intro" path="home.0.coverageIntro" value={coverageIntro} label="Texto de Inicio" multiline/>
            <p className="magie-home__coverage-focus">
              <span className="magie-home__coverage-focus-dot" aria-hidden="true" />
              <strong>{({
                es: "Cantón de Berna y sus alrededores",
                de: "Kanton Bern und Umgebung",
                fr: "Canton de Berne et environs",
                it: "Cantone di Berna e dintorni",
              } as Record<string,string>)[locale]}</strong>
            </p>
            <div className="magie-home__cantons-list">
              {cantons.map((canton,index) => (
                <span key={canton} className={`magie-home__canton-pill${index === 0 ? " magie-home__canton-pill--primary" : ""}`}>
                  <PageText path={`home.0.cantons.${index}.label`} value={canton} label="Zona atendida"/>
                </span>
              ))}
            </div>
            <PageControl path="home.0.cantons" label="Administrar zonas atendidas"/>
          </div>
          <div className="magie-home__guarantee-card" data-site-reveal="right">
            <div className="magie-home__guarantee-badge" aria-hidden="true"><SiteIcon name="check"/></div>
            <PageText as="h3" path="home.0.guaranteeTitle" value={guaranteeTitle} label="Texto de Inicio" multiline/>
            <PageText as="p" path="home.0.guaranteeText" value={guaranteeText} label="Texto de Inicio" multiline/>
            {quoteButton()}
          </div>
        </div>
      </section></div>

      <div><section className="magie-home__contact" data-site-reveal="up" aria-labelledby="contact-form-title">
        {contactData.page && <PageControl collection="pages" id={contactData.page.id} label="Editar este formulario en Contacto"/>}
        <ContactForm
          copy={contactData.copy}
          channel={contactData.channel}
          destination={contactData.destination}
        />
      </section></div>
    </main></PageTypographyScope>
  );
}
