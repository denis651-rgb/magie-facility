import PageText from "@/components/visual-editor/PageText";
import PageHeroImage,{PageImageButton} from "@/components/visual-editor/PageHeroImage";
import config from "@payload-config";
import { getPayload } from "payload";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Page } from "@/payload-types";
import { contactSegments, servicePath } from "@/lib/menu-routes";
import { companyContact } from "@/lib/public-services";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import PublicImage from "@/components/layout/PublicImage";
import ProjectGallery from "./ProjectGallery";
import { portfolioCopy } from "./copy";
import "./portfolio.css";

function safeExternalLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export default async function ProjectsPage({ locale, page, visualEditor=false }: { locale: Locale; page?: Page; visualEditor?:boolean }) {
  const payload = await getPayload({ config });
  const t = portfolioCopy[locale];
  const content = page?.projectsContent;
  const eyebrow = content?.eyebrow || t.projectsEyebrow;
  const heading = content?.title || page?.title || t.projectsTitle;
  const intro = content?.intro || t.projectsIntro;
  const countLabel = content?.countLabel || t.projectCount;
  const servicesLabel = content?.servicesLabel || t.projectServices;
  const projectContactLabel = content?.projectContactLabel || t.projectContact;
  const projectQuoteMessage = content?.projectQuoteMessage || t.projectQuote;
  const relatedMediaLabel = content?.relatedMediaLabel || t.relatedMedia;
  const openPhotoLabel = content?.openPhotoLabel || t.openPhoto;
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
  const phone = company.whatsapp.replace(/\D/g, "");
  const hasWhatsApp = /^[1-9]\d{6,14}$/.test(phone);
  const contact = `/${locale}/${contactSegments[locale]}`;

  return (
    <main className="portfolio-shell">
      <header className="portfolio-hero">
        {page && (heroImage || visualEditor) ? (
          <PageHeroImage
            editButton={false}
            className="portfolio-hero__image"
            src={heroImage ? `/media/paginas/${page.id}?media=${typeof heroImage === "object" ? heroImage.id : heroImage}` : '/images/magie-interior.webp'}
            alt={heroImage && typeof heroImage === "object" ? heroImage.alt : ""}
            variant="hero"
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
          />
        ) : (
          <img
            className="portfolio-hero__image"
            src="/images/magie-interior.webp"
            alt=""
          />
        )}
        <div className="portfolio-hero__shade" />
        <PageImageButton/>
        <div className="portfolio-hero__content">
          <PageText as="p" className="portfolio-hero__eyebrow" path="projectsContent.eyebrow" label="Texto superior de Trabajos" value={eyebrow} />
          <PageText as="h1" path="projectsContent.title" label="Título de Trabajos" value={heading} multiline />
          <PageText as="p" className="portfolio-hero__intro" path="projectsContent.intro" label="Introducción de Trabajos" value={intro} multiline />
          {projects.length > 0 && (
            <p className="portfolio-project-count">
              <strong>{projects.length.toString().padStart(2, "0")}</strong>
              <PageText as="span" path="projectsContent.countLabel" label="Etiqueta del contador" value={countLabel} />
            </p>
          )}
        </div>
      </header>
      <div className="portfolio-page">
      {projects.length ? (
        <div className="portfolio-projects">
          {projects.map((project) => {
            const photos = (project.gallery || []).map((image) => ({
              src: `/media/trabajos/${project.id}?media=${typeof image === "object" ? image.id : image}`,
              alt: typeof image === "object" ? image.alt || "" : "",
            }));
            const services = (project.services || []).filter((service) => typeof service === "object" && service._status === "published" && service.title && service.slug);
            const external = (project.externalMedia || []).flatMap((item) => {
              if (typeof item !== "object") return [];
              const href = safeExternalLink(item.url);
              return href ? [{ id: item.id, title: item.title, href }] : [];
            });
            return (
              <article key={project.id} className={`portfolio-project${photos.length ? "" : " portfolio-project--text"}`}>
                {photos.length > 0 && <ProjectGallery photos={photos} title={project.title} locale={locale} openLabel={openPhotoLabel} />}
                <div className="portfolio-project__copy">
                  {services.length > 0 && (
                    <ul className="portfolio-project__services" aria-label={servicesLabel}>
                      {services.map((service) => typeof service === "object" && (
                        <li key={service.id}><Link href={servicePath(locale, service.slug!)}>{service.title}</Link></li>
                      ))}
                    </ul>
                  )}
                  <h2>{project.title}</h2>
                  {project.summary && <p className="portfolio-project__summary">{project.summary}</p>}
                  {external.length > 0 && (
                    <div className="portfolio-project__external" aria-label={relatedMediaLabel}>
                      {external.map((item) => <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer">{item.title} <span aria-hidden="true">↗</span></a>)}
                    </div>
                  )}
                  <a className="portfolio-text-link" href={hasWhatsApp ? buildWhatsAppUrl(phone, `${projectQuoteMessage} «${project.title}».`) : contact} target={hasWhatsApp ? "_blank" : undefined} rel={hasWhatsApp ? "noopener noreferrer" : undefined}><PageText path="projectsContent.projectContactLabel" label="Botón de cotización del trabajo" value={projectContactLabel}/> <span aria-hidden="true">↗</span></a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="portfolio-empty">
          <figure><img src="/images/magie-interior.webp" alt="" width={1200} height={900} /><figcaption>{t.illustrativeImage}</figcaption></figure>
          <div><PageText as="h2" path="projectsContent.emptyTitle" label="Título sin trabajos" value={emptyTitle} /><PageText as="p" path="projectsContent.emptyText" label="Mensaje sin trabajos" value={emptyText} multiline /><Link className="portfolio-text-link" href={contact}><PageText path="projectsContent.contactLabel" label="Botón de contacto" value={contactLabel}/> <span aria-hidden="true">↗</span></Link></div>
        </section>
      )}
      <section className="portfolio-cta">
        <div><PageText as="h2" path="projectsContent.contactTitle" label="Título del contacto final" value={contactTitle} /><PageText as="p" path="projectsContent.contactText" label="Texto del contacto final" value={contactText} multiline /></div>
        <Link href={contact} className="portfolio-button"><PageText path="projectsContent.contactLabel" label="Botón de contacto" value={contactLabel}/> <span aria-hidden="true">↗</span></Link>
      </section>
      </div>
    </main>
  );
}
