import { getPayload } from "payload";
import config from "../src/payload.config";
const payload = await getPayload({ config });
try {
  const pages = await payload.find({
    collection: "pages",
    locale: "es",
    draft: false,
    depth: 0,
    pagination: false,
  });
  const bySlug = (slug: string) => pages.docs.find((p) => p.slug === slug);
  const nav = await payload.findGlobal({
    slug: "navigation",
    locale: "es",
    depth: 0,
  });
  const mappings = {
    home: bySlug("inicio"),
    services: bySlug("servicios"),
    about: bySlug("sobre-nosotros"),
    projects: bySlug("trabajos"),
    contact: pages.docs.find((p) => p.pageDesign === "contact"),
    why: pages.docs.find((p) => p.pageDesign === "why-choose-us"),
  };
  const items = [...(nav.menuItems || [])];
  for (const [destination, page] of Object.entries(mappings)) {
    if (!page) continue;
    const index = items.findIndex(
      (item) =>
        item.destination === destination ||
        (typeof item.page === "object" ? item.page?.id : item.page) === page.id,
    );
    if (index >= 0) items[index] = { ...items[index], page: page.id };
    else
      items.push({
        destination: destination as NonNullable<
          typeof nav.menuItems
        >[number]["destination"],
        page: page.id,
      });
  }
  await payload.updateGlobal({
    slug: "navigation",
    data: { homePage: mappings.home?.id || nav.homePage, menuItems: items },
  });
  console.log(
    "Inicio y menú enlazados a las páginas importadas; se conservan las opciones existentes.",
  );
  console.log(
    JSON.stringify({
      pages: pages.docs.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        design: p.pageDesign,
        status: p._status,
      })),
      categories: (await payload.count({ collection: "service-categories" }))
        .totalDocs,
      services: (await payload.count({ collection: "services" })).totalDocs,
      projects: (await payload.count({ collection: "projects" })).totalDocs,
      media: (await payload.count({ collection: "media" })).totalDocs,
    }),
  );
} finally {
  await payload.destroy();
}
