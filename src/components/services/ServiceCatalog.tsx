import SiteIcon from "@/components/ui/SiteIcon";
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
import ServiceCardText from "./ServiceCardText";
import PublicImage from "@/components/layout/PublicImage";
import type { Page } from "@/payload-types";
import { cleanServicesSectionCopy } from "@/lib/services-section-copy";
import { mediaFramingStyle, type DesktopFraming, type FramingPresentation } from "@/lib/desktop-framing";

function catalogFraming(image: DesktopFraming | number | null | undefined, presentation: FramingPresentation) {
  const media = typeof image === "object" ? image : undefined;
  return { objectPosition: `${media?.focalX ?? 50}% ${media?.focalY ?? 50}%`, ...mediaFramingStyle(media, presentation) };
}

export default async function ServiceCatalog({
  locale = "es",
  interactive = false,
  content,
}: {
  locale?: Locale;
  interactive?: boolean;
  content?: Page["servicesContent"];
}) {
  const [published, categories] = await Promise.all([
    publicServices(locale),
    interactive ? publicServiceCategories(locale, true) : [],
  ]);
  const services = published.filter(
    (service) => service.title && service.slug,
  );
  const t = publicMessages[locale];
  if (interactive) {
    const categoryCards = categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      categoryStyle: catalogFraming(category.image, "category"),
      serviceStyle: catalogFraming(category.image, "circle"),
      image: category.image
        ? `/media/categorias/${category.id}?media=${typeof category.image === "object" ? category.image.id : category.image}`
        : undefined,
    }));
    const categoryById = new Map(categoryCards.map((category) => [category.id, category]));
    const cards = services.flatMap((service) => {
      const categoryId = typeof service.category === "object" ? service.category?.id : service.category;
      const category = categoryById.get(categoryId);
      if (!category) return [];
      const cover = service.coverImage;
      const image = typeof cover === "object" ? cover : undefined;
      return [{
        id: service.id,
        title: service.title!,
        summary: service.summary,
        category: category.id,
        categoryName: category.name,
        href: servicePath(locale, service.slug!),
        image: serviceImage(service, cover) || category.image,
        hasCoverImage: Boolean(cover),
        categoryStyle: cover ? catalogFraming(image, "category") : category.categoryStyle,
        serviceStyle: cover ? catalogFraming(image, "circle") : category.serviceStyle,
        alt: image?.alt || "",
      }];
    });
    const categoriesWithServices = new Map<number, (typeof cards)[number]>();
    for (const card of cards) {
      if (!categoriesWithServices.has(card.category) || card.image)
        categoriesWithServices.set(card.category, card);
    }
    const sectionCopy = cleanServicesSectionCopy(content?.sectionCopy);
    return (
      <CatalogExplorer
        labels={{
          title: content?.catalogTitle,
          intro: content?.catalogIntro,
          all: content?.allLabel,
          read: content?.readLabel,
          empty: content?.emptyText,
          categoryAction: sectionCopy.categoryAction,
          resultsTitle: sectionCopy.resultsTitle,
          resultsIntro: sectionCopy.resultsIntro,
        }}
        locale={locale}
        categories={categoryCards.flatMap((category) => {
          const card = categoriesWithServices.get(category.id);
          return card ? [{
            ...category,
            image: category.image || card.image,
            categoryStyle: category.image ? category.categoryStyle : card.categoryStyle,
          }] : [];
        })}
        services={cards}
      />
    );
  }
  return (
    <section className="connected-section" aria-label={t.services}>
      <h2 data-site-reveal="up">{t.servicesTitle}</h2>
      <div className="service-grid">
        {services.map((service) => (
          <article className="service-card" key={service.id} data-site-reveal="stagger">
            {service.coverImage && (
              <span className="service-card__photo"><PublicImage
                src={serviceImage(service, service.coverImage)}
                alt={
                  typeof service.coverImage === "object"
                    ? service.coverImage.alt
                    : ""
                }
                sizes="auto, (max-width: 600px) 90vw, 35vw"
                style={mediaFramingStyle(service.coverImage, "circle")}
              /></span>
            )}
            <div>
              <ServiceCardText id={service.id} title={service.title!} summary={service.summary}>
                <h3><Link href={servicePath(locale, service.slug!)}>{service.title}</Link></h3>
                {service.summary && <p>{service.summary}</p>}
              </ServiceCardText>
              <Link
                className="text-link"
                href={servicePath(locale, service.slug!)}
              >
                {t.serviceRead} <SiteIcon name="arrow-right" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      {!services.length && <p>{t.emptyServices}</p>}
    </section>
  );
}
