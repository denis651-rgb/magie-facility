import SiteIcon from "@/components/ui/SiteIcon";
import { RichText } from "@payloadcms/richtext-lexical/react";
import config from "@payload-config";
import Link from "next/link";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { contactSegments } from "@/lib/menu-routes";
import type { Media, Page } from "@/payload-types";
import { companyCopy } from "./copy";
import "./company.css";

export default async function AboutSection({ locale, page: suppliedPage }: { locale: Locale; page?: Page }) {
  const payload = await getPayload({ config });
  const [company, pages] = await Promise.all([
    payload.findGlobal({ slug: "company-settings", locale, fallbackLocale: false, depth: 0, overrideAccess: true }),
    suppliedPage ? undefined : payload.find({
      collection: "pages",
      locale,
      fallbackLocale: false,
      draft: false,
      overrideAccess: true,
      depth: 1,
      pagination: false,
      where: { and: [{ pageDesign: { equals: "about" } }, { _status: { equals: "published" } }] },
    }),
  ]);
  const page = suppliedPage || pages?.docs.find((item) => item.title);
  const about = page?.about;
  const c = companyCopy[locale];
  const t = publicMessages[locale];
  const firstImage = about?.firstImage || page?.heroImage;
  const secondImage = about?.secondImage;
  const mediaURL = (image: Media | number) => `/media/paginas/${page!.id}?media=${typeof image === "object" ? image.id : image}`;
  const values = about?.values?.length
    ? about.values.map((item) => ({ title: item.label, text: "" }))
    : c.values;

  return (
    <main className="mf-company">
      <section className="mf-company-hero mf-container">
        <div>
          <p className="mf-eyebrow">{t.about}</p>
          <h1>{about?.bannerTitle || c.aboutTitle}</h1>
          <p className="mf-company-lead">{about?.bannerSubtitle || c.aboutIntro}</p>
          <Link className="mf-button" href={`/${locale}/${contactSegments[locale]}`}>
            {about?.buttonLabel || t.quoteShort}<span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
          </Link>
        </div>
        <figure className="mf-company-hero__photo">
          <img
            src={firstImage ? mediaURL(firstImage) : "/images/magie-team.webp"}
            alt={typeof firstImage === "object" ? firstImage?.alt || "" : ""}
            width={900}
            height={1050}
            fetchPriority="high"
          />
          <figcaption>{company.tradeName || "MAGIE Facility Service C&D"}</figcaption>
        </figure>
      </section>

      <section className="mf-company-intro mf-container mf-section">
        <div>
          <p className="mf-eyebrow">{t.who}</p>
          <h2>{about?.introTitle || c.aboutHeading}</h2>
        </div>
        <div className="mf-company-prose">
          {about?.introText ? <p>{about.introText}</p> : page?.content ? (
            <RichText data={page.content} />
          ) : <p>{company.about || c.aboutBody}</p>}
        </div>
      </section>

      <section className="mf-company-values">
        <div className="mf-container mf-section">
          <p className="mf-eyebrow">{c.approach}</p>
          <h2>{about?.valuesTitle || t.values}</h2>
          <div className="mf-company-value-grid">
            {values.map((value) => (
              <article key={value.title}>
                <span className="mf-company-mark" aria-hidden="true"><SiteIcon name="sparkles" /></span>
                <h3>{value.title}</h3>
                {value.text && <p>{value.text}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      {(about?.mission || about?.vision || about?.purposeTitle || secondImage) && (
        <section className="mf-container mf-section mf-company-purpose">
          {secondImage && <img src={mediaURL(secondImage)} alt={typeof secondImage === "object" ? secondImage.alt : ""} width={760} height={760} loading="lazy" />}
          <div>
            {about?.purposeTitle && <h2>{about.purposeTitle}</h2>}
            {(about?.mission || about?.vision) && !about.approved && <p className="mf-company-provisional">{t.provisional}</p>}
            {about?.mission && <article><h3>{about.missionTitle || t.mission}</h3><p>{about.mission}</p></article>}
            {about?.vision && <article><h3>{about.visionTitle || t.vision}</h3><p>{about.vision}</p></article>}
          </div>
        </section>
      )}
    </main>
  );
}
