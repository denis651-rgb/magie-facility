import ProjectCardView from './ProjectCardView'
import PageTypographyScope from '@/components/layout/PageTypographyScope'
import PageControl from '@/components/visual-editor/PageControl'
import RevealHeading from '@/components/about/RevealHeading'
import {projectCardLabels} from '@/lib/project-card'
import PageTextBase from "@/components/visual-editor/PageText";
import type {ComponentProps} from 'react';
import PageHeroImage,{PageImageButton} from "@/components/visual-editor/PageHeroImage";
import config from "@payload-config";
import { getPayload } from "payload";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Page } from "@/payload-types";
import { pageImageURL } from "@/lib/page-preview-media";
import { contactSegments } from "@/lib/menu-routes";
import { companyContact } from "@/lib/public-services";
import { defaultProjectsBannerImage } from "@/lib/page-banner-media";
import { portfolioCopy } from "./copy";
import "./portfolio.css";

export default async function ProjectsPage({ locale, page, visualEditor=false }: { locale: Locale; page?: Page; visualEditor?:boolean }) {
  const payload = await getPayload({ config });
  const t = portfolioCopy[locale];
  const content = page?.projectsContent;
  const defaults:Record<string,string>={eyebrow:t.projectsEyebrow,title:page?.title || t.projectsTitle,intro:t.projectsIntro,countLabel:t.projectCount,emptyTitle:t.emptyProjectsTitle,emptyText:t.emptyProjectsText,contactTitle:t.contactTitle,contactText:t.contactText,contactLabel:t.contact};
  function PageText(props:ComponentProps<typeof PageTextBase>){return <PageTextBase {...props} fallback={defaults[props.path.slice('projectsContent.'.length)]}/>}
  const eyebrow = content?.eyebrow || t.projectsEyebrow;
  const heading = content?.title || page?.title || t.projectsTitle;
  const intro = content?.intro || t.projectsIntro;
  const countLabel = content?.countLabel || t.projectCount;
  const emptyTitle = content?.emptyTitle || t.emptyProjectsTitle;
  const emptyText = content?.emptyText || t.emptyProjectsText;
  const contactTitle = content?.contactTitle || t.contactTitle;
  const contactText = content?.contactText || t.contactText;
  const contactLabel = content?.contactLabel || t.contact;
  const heroImage = page?.heroImage;
  const [result, company] = await Promise.all([
    payload.find({
      collection: "projects", locale, fallbackLocale: false, draft: false,
      overrideAccess: true, depth: 2, pagination: false,
      where: { _status: { equals: "published" } }, sort: "-createdAt",
    }),
    companyContact(),
  ]);
  const projects = result.docs.filter((project) => project.title);
  const contact = `/${locale}/${contactSegments[locale]}`;

  return (
    <PageTypographyScope pageId={page?.id}><main className="portfolio-shell">
      <header className="portfolio-hero">
        {page && (heroImage || visualEditor) ? (
          <PageHeroImage
            editButton={false}
            className="portfolio-hero__image"
            src={heroImage ? pageImageURL(page, heroImage, locale) : defaultProjectsBannerImage}
            alt={heroImage && typeof heroImage === "object" ? heroImage.alt : ""}
            variant="hero"
            desktopFraming={heroImage}
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
          />
        ) : (
          <img
            className="portfolio-hero__image"
            src={defaultProjectsBannerImage}
            alt=""
          />
        )}
        <div className="portfolio-hero__shade" />
        <PageImageButton/>
        <div className="portfolio-hero__content">
          <PageText as="p" className="portfolio-hero__eyebrow" path="projectsContent.eyebrow" label="Texto superior de Trabajos" value={eyebrow} />
          {visualEditor ? <PageText as="h1" path="projectsContent.title" label="Título de Trabajos" value={heading} multiline /> : <RevealHeading as="h1" value={heading} variant="site" />}
          <PageText as="p" className="portfolio-hero__intro" path="projectsContent.intro" label="Introducción de Trabajos" value={intro} multiline reveal="after-title" />
          {projects.length > 0 && (
            <p className="portfolio-project-count" data-site-reveal="after-title">
              <strong>{projects.length.toString().padStart(2, "0")}</strong>
              <PageText as="span" path="projectsContent.countLabel" label="Etiqueta del contador" value={countLabel} />
            </p>
          )}
        </div>
      </header>
      <div className="portfolio-page">
      <PageControl path="projectsContent" label="Administrar textos, enlaces y mensajes del listado"/>
      {projects.length ? (
        <div className="portfolio-projects">
          {projects.map(project=><ProjectCardView key={project.id} project={project} locale={locale} whatsapp={company.whatsapp} labels={projectCardLabels(locale,content)}/>)}
        </div>
      ) : (
        <section className="portfolio-empty" data-site-reveal="up">
          <figure><img src="/images/magie-interior.webp" alt="" width={1200} height={900} /><figcaption>{t.illustrativeImage}</figcaption></figure>
          <div><PageText as="h2" path="projectsContent.emptyTitle" label="Título sin trabajos" value={emptyTitle} /><PageText as="p" path="projectsContent.emptyText" label="Mensaje sin trabajos" value={emptyText} multiline /><Link className="portfolio-text-link" href={contact}><PageText path="projectsContent.contactLabel" label="Botón de contacto" value={contactLabel}/> <span aria-hidden="true">↗</span></Link></div>
        </section>
      )}
      <section className="portfolio-cta" data-site-reveal="up">
        <div><PageText as="h2" path="projectsContent.contactTitle" label="Título del contacto final" value={contactTitle} /><PageText as="p" path="projectsContent.contactText" label="Texto del contacto final" value={contactText} multiline /></div>
        <Link href={contact} className="portfolio-button"><PageText path="projectsContent.contactLabel" label="Botón de contacto" value={contactLabel}/> <span aria-hidden="true">↗</span></Link>
      </section>
      </div>
    </main></PageTypographyScope>
  );
}
