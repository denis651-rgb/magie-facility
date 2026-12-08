import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from "@/i18n/config";
import { contactSegments } from "@/lib/menu-routes";
import ServiceCatalog from "@/components/services/ServiceCatalog";
import Link from "next/link";
import { portfolioCopy } from "./copy";
import "./portfolio.css";

export default async function ServicesPage({ locale }: { locale: Locale }) {
  const t = portfolioCopy[locale];
  return (
    <main className="portfolio-page">
      <header className="portfolio-hero portfolio-hero--services">
        <div className="portfolio-hero__copy">
          <p className="portfolio-eyebrow">{t.servicesEyebrow}</p>
          <h1>{t.servicesTitle}</h1>
          <p className="portfolio-intro">{t.servicesIntro}</p>
          <a className="portfolio-button" href="#service-catalog">{t.catalogTitle} <span aria-hidden="true"><SiteIcon name="arrow-down" /></span></a>
        </div>
        <div className="portfolio-hero__image">
          <img src="/images/magie-cleaning.webp" alt="" width={1200} height={900} fetchPriority="high" />
        </div>
      </header>
      <div id="service-catalog" className="portfolio-catalog-anchor">
        <ServiceCatalog locale={locale} />
      </div>
      <section className="portfolio-cta">
        <div><h2>{t.contactTitle}</h2><p>{t.contactText}</p></div>
        <Link href={`/${locale}/${contactSegments[locale]}`} className="portfolio-button">{t.contact} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span></Link>
      </section>
    </main>
  );
}
