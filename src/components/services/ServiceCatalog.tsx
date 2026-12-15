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
import { catalogMessages } from "@/i18n/catalog-messages";
import { slugFromLabel } from "@/hooks/automaticSlug";

const categoryLabels: Record<string, string> = {
  "mantenimiento-y-consergeria": "Mantenimiento y conserjería",
  "mantenimiento-y-conserjeria": "Mantenimiento y conserjería",
  "limpiezas-puntuales-y-especializados": "Limpiezas puntuales y especializadas",
  "limpiezas-puntuales-y-especializadas": "Limpiezas puntuales y especializadas",
  "limpieza-de-espacios": "Limpieza de espacios",
};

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
      name: (locale === "es" && categoryLabels[slugFromLabel(category.name)]) || category.name,
      description: locale === "es" && category.description?.startsWith("Cuidamos tus espacios para que disfrutes de lo importante.")
        ? "Limpieza profesional para viviendas, oficinas, edificios y locales comerciales."
        : category.description,
      focalX: typeof category.image === "object" ? category.image?.focalX : undefined,
      focalY: typeof category.image === "object" ? category.image?.focalY : undefined,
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
        focalX: cover ? image?.focalX : category.focalX,
        focalY: cover ? image?.focalY : category.focalY,
        alt: image?.alt || "",
      }];
    });
    const categoriesWithServices = new Map<number, (typeof cards)[number]>();
    for (const card of cards) {
      if (!categoriesWithServices.has(card.category) || card.image)
        categoriesWithServices.set(card.category, card);
    }
    const catalogTitle = content?.catalogTitle?.trim();
    return (
      <CatalogExplorer
        labels={{
          title: locale === "es" && catalogTitle && /^¿?que servicio buscas\??$/i.test(catalogTitle.normalize("NFD").replace(/\p{M}/gu, ""))
            ? catalogMessages.es.areas : catalogTitle,
          intro: content?.catalogIntro,
          all: content?.allLabel,
          read: content?.readLabel,
          empty: content?.emptyText,
        }}
        locale={locale}
        categories={categoryCards.flatMap((category) => {
          const card = categoriesWithServices.get(category.id);
          return card ? [{
            ...category,
            image: category.image || card.image,
            focalX: category.image ? category.focalX : card.focalX,
            focalY: category.image ? category.focalY : card.focalY,
          }] : [];
        })}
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
