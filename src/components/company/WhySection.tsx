import SiteIcon from "@/components/ui/SiteIcon";
import config from "@payload-config";
import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/config";
import { contactSegments } from "@/lib/menu-routes";
import { publicMessages } from "@/i18n/public-messages";
import { companyCopy } from "./copy";
import "./company.css";

const whySlugs = {
  es: "por-que-elegirnos",
  de: "warum-magie",
  fr: "pourquoi-nous",
  it: "perche-sceglierci",
};

export default async function WhySection({ locale }: { locale: Locale }) {
  const c = companyCopy[locale];
  const payload = await getPayload({ config });
  const pages = await payload.find({
    collection: "pages", locale, fallbackLocale: false, draft: false, overrideAccess: true,
    depth: 1, limit: 1,
    where: { and: [{ _status: { equals: "published" } }, { slug: { equals: whySlugs[locale] } }] },
  });
  const page = pages.docs[0]?.title ? pages.docs[0] : undefined;
  const image = page?.heroImage;
  const imageID = typeof image === "object" ? image?.id : image;
  return (
    <main className="mf-company">
      <section className="mf-company-hero mf-container">
        <div>
          <p className="mf-eyebrow">{c.why}</p>
          <h1>{page?.title || c.whyTitle}</h1>
          {page?.content ? <div className="mf-company-prose"><RichText data={page.content} /></div> : <p className="mf-company-lead">{c.whyIntro}</p>}
          <Link className="mf-button" href={`/${locale}/${contactSegments[locale]}`}>
            {publicMessages[locale].quoteShort}<span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
          </Link>
        </div>
        <figure className="mf-company-hero__photo mf-company-hero__photo--wide">
          <img
            src={imageID && page ? `/media/paginas/${page.id}?media=${imageID}` : "/images/magie-interior.webp"}
            alt={typeof image === "object" ? image?.alt || "" : ""}
            width={900} height={950} fetchPriority="high"
          />
        </figure>
      </section>
      <section className="mf-container mf-section" aria-label={c.why}>
        <div className="mf-company-reasons">
          {c.reasons.map((reason) => (
            <article key={reason.title}>
              <span className="mf-company-mark" aria-hidden="true"><SiteIcon name="check" /></span>
              <h2>{reason.title}</h2>
              <p>{reason.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mf-company-process">
        <div className="mf-container mf-section">
          <h2>{c.processTitle}</h2>
          <ol>
            {c.steps.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
          </ol>
        </div>
      </section>
    </main>
  );
}
