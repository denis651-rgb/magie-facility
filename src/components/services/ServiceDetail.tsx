import "./service-detail.css";
import PublicImage from "@/components/layout/PublicImage";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { publicCatalogPath } from "@/lib/public-pages";
import CatalogBackLink from "./CatalogBackLink";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import {
  companyContact,
  publicService,
  serviceImage,
} from "@/lib/public-services";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export default async function ServiceDetail({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const t = publicMessages[locale];
  const [service, company, catalogPath] = await Promise.all([
    publicService(slug, locale),
    companyContact(),
    publicCatalogPath(locale),
  ]);
  if (!service) notFound();
  const phone = company.whatsapp.replace(/\D/g, "");
  const whatsapp = /^[1-9]\d{6,14}$/.test(phone)
    ? buildWhatsAppUrl(
        phone,
        t.quoteService + " " + service.title?.replace(/[.!?]+$/, "") + ".",
      )
    : undefined;
  return (
    <main
      className="services-site service-info-page"
      key={service.id + "-" + locale}
    >
      <article className="service-info">
        <CatalogBackLink catalogPath={catalogPath} label={t.backCatalog} />
        <div
          className={
            "service-info__hero" +
            (!service.coverImage ? " service-info__hero--text" : "")
          }
        >
          {service.coverImage && (
            <figure className="service-info__photo">
              <PublicImage
                src={serviceImage(service, service.coverImage)}
                alt={
                  typeof service.coverImage === "object"
                    ? service.coverImage.alt
                    : ""
                }
                fetchPriority="high"
                loading="eager"
                variant="hero"
                sizes="(max-width: 900px) 92vw, 50vw"
                style={typeof service.coverImage === "object" ? {
                  objectPosition: `${service.coverImage.focalX ?? 50}% ${service.coverImage.focalY ?? 50}%`,
                } : undefined}
              />
            </figure>
          )}
          <div className="service-info__body">
            <p className="service-info__eyebrow">
              {
                {
                  es: "Acerca del servicio",
                  de: "Über diese Leistung",
                  fr: "À propos du service",
                  it: "Informazioni sul servizio",
                }[locale]
              }
            </p>
            <h1>{service.title}</h1>
            {service.summary && (
              <p className="service-info__summary">{service.summary}</p>
            )}
            {service.description && (
              <div className="service-copy">
                <RichText
                  data={service.description}
                  converters={({ defaultConverters }) => ({
                    ...defaultConverters,
                    heading: ({ node, nodesToJSX }) => (
                      <h2>{nodesToJSX({ nodes: node.children })}</h2>
                    ),
                  })}
                />
              </div>
            )}
            <section className="service-info__quote">
              <h2 className="service-info__eyebrow">{t.quoteShort}</h2>
              {whatsapp ? (
                <a
                  className="service-info__contact"
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.quoteWhatsApp}
                >
                  <span>{company.whatsapp}</span>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a9 9 0 0 1-13 8.1L3 21l1.4-5A9 9 0 1 1 21 11.5Z" />
                    <path d="M8 7c0 5 4 8 8 8l1-2-3-1-1 1c-2-1-3-2-4-4l1-1-1-2Z" />
                  </svg>
                </a>
              ) : (
                <p>{t.missingWhatsApp}</p>
              )}
            </section>
          </div>
        </div>
        {!!service.benefits?.length && (
          <section>
            <h2>{t.benefits}</h2>
            <ul>
              {service.benefits.map((item, index) => (
                <li key={item.id || index}>{item.text}</li>
              ))}
            </ul>
          </section>
        )}
        {!!service.gallery?.length && (
          <section>
            <h2>{t.gallery}</h2>
            <div className="gallery">
              {service.gallery.map((image) => (
                <PublicImage
                  key={typeof image === "object" ? image.id : image}
                  src={serviceImage(service, image)}
                  alt={typeof image === "object" ? image.alt : ""}
                  loading="lazy"
                  sizes="auto, (max-width: 600px) 90vw, 38vw"
                />
              ))}
            </div>
          </section>
        )}
        {!!service.externalMedia?.length && (
          <section>
            <h2>{t.moreService}</h2>
            <div className="external-links">
              {service.externalMedia.map((item) => {
                if (typeof item !== "object" || !/^https:\/\//i.test(item.url))
                  return null;
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.title} ↗
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
