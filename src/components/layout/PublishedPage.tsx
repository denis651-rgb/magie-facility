import type { Locale } from "@/i18n/config";
import type { Page } from "@/payload-types";
import AboutPage from "@/components/about/AboutPage";
import HomePage from "@/components/home/HomePage";
import WhyChooseUsPage from "@/components/why-choose-us/WhyChooseUsPage";
import { redirect } from "next/navigation";
import { contactSegments } from "@/lib/menu-routes";
import ProjectsPage from "@/components/portfolio/ProjectsPage";
import ServiceCatalog from "@/components/services/ServiceCatalog";
import ServicesLanding from "@/components/services/ServicesLanding";
import { publicCatalogPage } from "@/lib/public-pages";
import { RichText } from "@payloadcms/richtext-lexical/react";
import PublicImage from "./PublicImage";

export default async function PublishedPage({
  page,
  locale,
}: {
  page: Page;
  locale: Locale;
}) {
  if (page.pageDesign === "contact")
    redirect(`/${locale}/${contactSegments[locale]}`);
  if (page.pageDesign === 'home') return <HomePage locale={locale} pageOverride={page} />;
  if (page.pageDesign === "why-choose-us")
    return <WhyChooseUsPage page={page} locale={locale} />;
  if (page.pageDesign === "about")
    return <AboutPage page={page} locale={locale} />;
  if (page.pageDesign === "projects")
    return <ProjectsPage page={page} locale={locale} />;
  if (
    page.pageDesign === "services" ||
    (page.showServices && (await publicCatalogPage(locale))?.id === page.id)
  )
    return <ServicesLanding page={page} locale={locale} />;

  const image = page.heroImage;
  return (
    <main className="services-site">
      <article className="service-detail">
        <h1>{page.title}</h1>
        {image && (
          <PublicImage
            className="service-cover"
            src={`/media/paginas/${page.id}?media=${typeof image === "object" ? image.id : image}`}
            alt={typeof image === "object" ? image.alt : ""}
            variant="hero"
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 900px) 94vw, 1200px"
          />
        )}
        {page.content && (
          <div className="service-copy">
            <RichText data={page.content} />
          </div>
        )}
      </article>
      {page.showServices && <ServiceCatalog locale={locale} />}
    </main>
  );
}
