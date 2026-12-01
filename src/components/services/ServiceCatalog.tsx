import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { servicePath } from "@/lib/menu-routes";
import Link from "next/link";
import {
  publicServices,
  publicServiceCategories,
  serviceImage,
} from "@/lib/public-services";
import CatalogExplorer from "./CatalogExplorer";
import PublicImage from "@/components/layout/PublicImage";
import type { Page } from "@/payload-types";

export default async function ServiceCatalog({
  locale = "es",
  interactive = false,
  content,
}: {
  locale?: Locale;
  interactive?: boolean;
  content?: Page["servicesContent"];
}) {
  const services = (await publicServices(locale)).filter(
    (service) => service.title && service.slug,
  );
  const t = publicMessages[locale];
  if (interactive) {
    const categories = await publicServiceCategories(locale, true);
    const cards = services
      .filter((service) =>
        categories.some(
          (category) =>
            category.id ===
            (typeof service.category === "object"
              ? service.category?.id
              : service.category),
        ),
      )
      .map((service) => ({
        id: service.id,
        title: service.title!,
        summary: service.summary,
        category:
          typeof service.category === "object"
            ? service.category!.id
            : service.category,
        href: servicePath(locale, service.slug!),
        image: serviceImage(service, service.coverImage),
        focalX:
          typeof service.coverImage === "object"
            ? service.coverImage?.focalX
            : undefined,
        focalY:
          typeof service.coverImage === "object"
            ? service.coverImage?.focalY
            : undefined,
        alt:
          typeof service.coverImage === "object"
            ? service.coverImage?.alt || ""
            : "",
      }));
    return (
      <CatalogExplorer
        labels={{
          title: content?.catalogTitle,
          intro: content?.catalogIntro,
          all: content?.allLabel,
          read: content?.readLabel,
          empty: content?.emptyText,
        }}
        locale={locale}
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name!,
          description: category.description,
          focalX: category.image
            ? typeof category.image === "object"
              ? category.image.focalX
              : 50
            : cards.find(
                (service) => service.category === category.id && service.image,
              )?.focalX,
          focalY: category.image
            ? typeof category.image === "object"
              ? category.image.focalY
              : 50
            : cards.find(
                (service) => service.category === category.id && service.image,
              )?.focalY,
          image: category.image
            ? "/media/categorias/" +
              category.id +
              "?media=" +
              (typeof category.image === "object"
                ? category.image.id
                : category.image)
            : cards.find(
                (service) => service.category === category.id && service.image,
              )?.image,
        }))}
        services={cards}
      />
    );
  }
  return (
    <section className="connected-section" aria-label={t.services}>
      <h2>{t.servicesTitle}</h2>
      <div className="service-grid">
        {services.map((service) => (
          <article className="service-card" key={service.id}>
            {service.coverImage && (
              <PublicImage
                src={serviceImage(service, service.coverImage)}
                alt={
                  typeof service.coverImage === "object"
                    ? service.coverImage.alt
                    : ""
                }
                sizes="auto, (max-width: 600px) 90vw, 35vw"
              />
            )}
            <div>
              <h3>
                <Link href={servicePath(locale, service.slug!)}>
                  {service.title}
                </Link>
              </h3>
              {service.summary && <p>{service.summary}</p>}
              <Link
                className="text-link"
                href={servicePath(locale, service.slug!)}
              >
                {t.serviceRead} →
              </Link>
            </div>
          </article>
        ))}
      </div>
      {!services.length && <p>{t.emptyServices}</p>}
    </section>
  );
}
