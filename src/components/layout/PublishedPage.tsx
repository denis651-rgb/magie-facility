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


import StandardPageView from './StandardPageView';
import PageTypographyScope from './PageTypographyScope';

export default async function PublishedPage({
  page,
  locale,
}: {
  page: Page;
  locale: Locale;
}) {
  if (page.pageDesign === "home")
    return <HomePage locale={locale} page={page} />;
  if (page.pageDesign === "contact")
    redirect(`/${locale}/${contactSegments[locale]}`);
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

  return <PageTypographyScope pageId={page.id}><StandardPageView page={page} locale={locale} catalog={page.showServices?<ServiceCatalog locale={locale}/>:undefined}/></PageTypographyScope>;
}
