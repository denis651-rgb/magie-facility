import type { PayloadRequest } from "payload";
import { administratorOnly } from "../access/roles";
import { defaultLocale, locales } from "../i18n/config";
import type { Media } from "../payload-types";

type Asset = number | Media | null | undefined;
function add(set: Set<number>, items: Asset[]) {
  for (const item of items) {
    const id = typeof item === "object" ? item?.id : item;
    if (typeof id === "number") set.add(id);
  }
}

function richMedia(value: unknown, ids: Set<number>) {
  if (!value || typeof value !== "object") return;
  if ("relationTo" in value && value.relationTo === "media" && "value" in value) add(ids, [value.value as Asset]);
  for (const child of Object.values(value)) richMedia(child, ids);
}

export async function mediaPageFilter(req: PayloadRequest) {
  if (!administratorOnly({ req })) return Response.json({ error: "Acceso restringido." }, { status: 403 });
  const payload = req.payload;
  const scope = { depth: 0, pagination: false, overrideAccess: false, user: req.user!, locale: defaultLocale, fallbackLocale: false } as const;
  const [pageResults, services, publishedServices, categories, projects, publishedProjects, company, settings] = await Promise.all([
    Promise.all([defaultLocale, ...locales.filter(locale => locale !== defaultLocale)].flatMap(locale => [false, true].map(draft => payload.find({ collection: "pages", ...scope, locale, draft })))),
    payload.find({ collection: "services", ...scope, draft: true, sort: "sortOrder" }),
    payload.find({ collection: "services", ...scope, draft: false, sort: "sortOrder", where: { _status: { equals: "published" } } }),
    payload.find({ collection: "service-categories", ...scope }),
    payload.find({ collection: "projects", ...scope, draft: true, sort: "-createdAt" }),
    payload.find({ collection: "projects", ...scope, draft: false, sort: "-createdAt", where: { _status: { equals: "published" }, featured: { equals: true } } }),
    payload.findGlobal({ slug: "company-settings", depth: 0, user: req.user!, locale: defaultLocale, overrideAccess: false }),
    payload.findGlobal({ slug: "site-settings", depth: 0, user: req.user!, locale: defaultLocale, overrideAccess: false }),
  ]);
  const byPage = new Map<number, { label: string; ids: Set<number> }>();
  const allPages = pageResults.flatMap(result => result.docs);
  const catalog = new Set<number>();
  add(catalog, categories.docs.map(category => category.image));
  for (const service of [...services.docs, ...publishedServices.docs]) {
    add(catalog, [service.coverImage, ...(service.gallery ?? [])]);
    richMedia(service.description, catalog);
  }
  const portfolio = new Set<number>();
  for (const project of projects.docs) add(portfolio, project.gallery ?? []);
  const homeCards = new Set<number>();
  const featured = publishedServices.docs.filter(service => service.featured);
  add(homeCards, (featured.length ? featured : publishedServices.docs).slice(0, 3).map(service => service.coverImage));
  add(homeCards, publishedProjects.docs.slice(0, 3).map(project => project.gallery?.[0]));

  for (const page of allPages) {
    const entry = byPage.get(page.id) ?? { label: page.title || `Página ${page.id}`, ids: new Set<number>() };
    add(entry.ids, [page.heroImage]);
    if (page.pageDesign === "about") add(entry.ids, [page.about?.firstImage, page.about?.secondImage]);
    if (page.pageDesign === "services") {
      add(entry.ids, [page.servicesContent?.presentationImage]);
      if (!page.servicesContent?.presentationImage) {
        const about = allPages.find(candidate => candidate.pageDesign === "about");
        add(entry.ids, [about?.about?.firstImage || about?.about?.secondImage]);
      }
      add(entry.ids, [...catalog]);
    }
    if (page.pageDesign === "projects") add(entry.ids, [...portfolio]);
    if (page.pageDesign === "home") {
      for (const home of page.home ?? []) for (const item of home.compareItems ?? []) add(entry.ids, [item.beforeImage, item.afterImage]);
      add(entry.ids, [...(page.showServices ? catalog : homeCards)]);
      add(entry.ids, [...homeCards]);
    }
    richMedia(page.content, entry.ids);
    byPage.set(page.id, entry);
  }
  const brand = new Set<number>();
  add(brand, [company.logo, settings.favicon]);
  const options = [...byPage].map(([id, entry]) => ({ key: String(id), label: entry.label, ids: [...entry.ids].sort((a, b) => a - b) }));
  options.sort((a, b) => a.label.localeCompare(b.label, "es"));
  options.push({ key: "brand", label: "Marca y elementos compartidos", ids: [...brand].sort((a, b) => a - b) });
  return Response.json(options, { headers: { "Cache-Control": "no-store" } });
}
