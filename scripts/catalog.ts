import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { commitTransaction, createLocalReq, getPayload, initTransaction, killTransaction, type Payload } from "payload";
import { defaultLocale, locales, type Locale } from "../src/i18n/config";
import config from "../src/payload.config";
import type { Service, ServiceCategory } from "../src/payload-types";
import { asObject, keepLocalUploads, portableRichText } from "./portable-content";
import { catalogMediaImporter, exportCatalogImage, readCatalogImage, type CatalogImage } from "./catalog-media";

const [action, ...flags] = process.argv.slice(2);
if (!["export", "import"].includes(action) || flags.some((flag) => flag !== "--text-only"))
  throw new Error("Usa catalog:export o catalog:import [--text-only].");
const textOnly = flags.includes("--text-only");
const file = path.resolve("content-backups/catalog", textOnly ? "catalog-text.json" : "catalog.json");
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const query = { locale: "all", fallbackLocale: false, depth: 0 } as const;
type Translations<T> = Partial<Record<Locale, T>>;
type CategoryText = { slug: string; name: string; description?: string | null };
type ServiceText = Pick<Service, "summary" | "description" | "benefits" | "seoTitle" | "seoDescription"> & { slug: string; title: string };
type Category = { active: boolean; sortOrder: number; parent: string | null; translations: Translations<CategoryText>; image?: CatalogImage };
type Entry = { category: string; featured: boolean; sortOrder: number; translations: Translations<ServiceText>; coverImage?: CatalogImage; gallery?: CatalogImage[] };
type Catalog = { version: 1; categories: Category[]; services: Entry[]; heroImage?: CatalogImage };
const servicesPage = { collection: "pages", locale: defaultLocale, depth: 0, limit: 1, where: { slug: { equals: "servicios" }, _status: { equals: "published" } } } as const;

function slug(value: unknown): string {
  if (typeof value !== "string" || !validSlug.test(value)) throw new Error("Identificador de catálogo no válido.");
  return value;
}

function title(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Falta un nombre o título del catálogo.");
  return value;
}

function optionalText(value: unknown): string | null | undefined {
  return value === null || typeof value === "string" ? value : undefined;
}

function idOf(value: number | { id: number } | null | undefined) {
  return typeof value === "object" ? value?.id : value;
}

function categoryText(value: Record<string, unknown>): CategoryText {
  return { slug: slug(value.slug), name: title(value.name), description: optionalText(value.description) };
}

function serviceText(value: Record<string, unknown>): ServiceText {
  const benefits = value.benefits === null ? null : Array.isArray(value.benefits)
    ? value.benefits.map((benefit) => ({ text: title(asObject(benefit).text) }))
    : undefined;
  return {
    slug: slug(value.slug), title: title(value.title),
    summary: optionalText(value.summary), description: portableRichText(value.description),
    benefits, seoTitle: optionalText(value.seoTitle), seoDescription: optionalText(value.seoDescription),
  };
}

function localeFields(doc: object, locale: Locale) {
  return Object.fromEntries(Object.entries(doc).map(([field, values]) => [field, asObject(values)[locale]]));
}

function translationsOf<T>(doc: unknown, parse: (fields: Record<string, unknown>) => T) {
  return Object.fromEntries(locales.flatMap((locale) => {
    const fields = asObject(doc)[locale];
    return fields ? [[locale, parse(asObject(fields))]] : [];
  })) as Translations<T>;
}

function exportTranslations<T>(doc: object, label: "name" | "title", parse: (fields: Record<string, unknown>) => T) {
  return Object.fromEntries(locales.flatMap((locale) => {
    const fields = localeFields(doc, locale);
    return fields[label] && fields.slug ? [[locale, parse(fields)]] : [];
  })) as Translations<T>;
}

function primary(entry: Category | Entry): string {
  const translation = entry.translations[defaultLocale];
  if (!translation) throw new Error("Cada categoría y ficha necesita un identificador en español.");
  return translation.slug;
}

function validateCatalog(catalog: Catalog): Catalog {
  for (const entries of [catalog.categories, catalog.services]) {
    for (const locale of locales) {
      const keys = entries.flatMap((entry) => entry.translations[locale]?.slug ?? []);
      if (new Set(keys).size !== keys.length) throw new Error(`Hay identificadores de catálogo duplicados en ${locale}.`);
    }
  }
  const categories = new Map(catalog.categories.map((category) => [primary(category), category]));
  for (const category of catalog.categories) {
    const visited = new Set([primary(category)]);
    for (let parent = category.parent; parent; parent = categories.get(parent)!.parent) {
      if (!categories.has(parent) || visited.has(parent)) throw new Error(`Categoría superior no válida: ${parent}.`);
      visited.add(parent);
    }
  }
  for (const service of catalog.services) {
    primary(service);
    if (!categories.has(service.category)) throw new Error(`Categoría inexistente: ${service.category}.`);
  }
  return catalog;
}

function readCatalog(value: unknown): Catalog {
  const input = asObject(value);
  if (input.version !== 1 || !Array.isArray(input.categories) || !Array.isArray(input.services)) {
    throw new Error("El archivo catalog.json no tiene el formato esperado.");
  }
  return validateCatalog({
    version: 1,
    heroImage: textOnly || input.heroImage == null ? undefined : readCatalogImage(input.heroImage),
    categories: input.categories.map((entry) => {
      const data = asObject(entry);
      return {
        active: data.active !== false,
        sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
        parent: data.parent == null ? null : slug(data.parent),
        image: textOnly || data.image == null ? undefined : readCatalogImage(data.image),
        translations: translationsOf(data.translations, categoryText),
      };
    }),
    services: input.services.map((entry) => {
      const data = asObject(entry);
      return {
        category: slug(data.category),
        featured: data.featured === true,
        sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
        coverImage: textOnly || data.coverImage == null ? undefined : readCatalogImage(data.coverImage),
        gallery: !textOnly && Array.isArray(data.gallery) ? data.gallery.map(readCatalogImage) : undefined,
        translations: translationsOf(data.translations, serviceText),
      };
    }),
  });
}

async function exportCatalog(payload: Payload) {
  const [categories, services, pages, media] = await Promise.all([
    payload.find({ ...query, collection: "service-categories", pagination: false }),
    payload.find({ ...query, collection: "services", pagination: false, where: { _status: { equals: "published" } } }),
    textOnly ? Promise.resolve({ docs: [] }) : payload.find(servicesPage),
    textOnly ? Promise.resolve({ docs: [] }) : payload.find({ ...query, collection: "media", pagination: false }),
  ]);
  const assets = new Map(media.docs.map((doc) => [doc.id, doc]));
  const exported = new Map<number, Promise<CatalogImage>>();
  function image(id: number): Promise<CatalogImage> {
    const existing = exported.get(id);
    if (existing) return existing;
    const asset = assets.get(id);
    if (!asset) throw new Error(`No existe la imagen de catálogo ${id}.`);
    const pending = exportCatalogImage(asset);
    exported.set(id, pending);
    return pending;
  }
  function optionalImage(id: number | null | undefined) {
    return textOnly || id == null ? undefined : image(id);
  }
  const names = new Map(categories.docs.map((doc) => [doc.id, slug(asObject(doc.slug)[defaultLocale])]));
  const categoryKey = (id: number | undefined | null) => slug(id == null ? undefined : names.get(id));
  const catalog = validateCatalog({
    version: 1,
    heroImage: await optionalImage(idOf(pages.docs[0]?.heroImage)),
    categories: (await Promise.all(categories.docs.map(async (doc) => ({
      active: doc.active !== false, sortOrder: doc.sortOrder ?? 0,
      parent: doc.parent ? categoryKey(idOf(doc.parent)) : null,
      image: await optionalImage(idOf(doc.image)),
      translations: exportTranslations(doc, "name", categoryText),
    })))).sort((a, b) => primary(a).localeCompare(primary(b))),
    services: (await Promise.all(services.docs.map(async (doc) => ({
      category: categoryKey(idOf(doc.category)), featured: doc.featured === true, sortOrder: doc.sortOrder ?? 0,
      coverImage: await optionalImage(idOf(doc.coverImage)),
      gallery: !textOnly && doc.gallery?.length ? await Promise.all(doc.gallery.map((asset) => image(idOf(asset)!))) : undefined,
      translations: exportTranslations(doc, "title", serviceText),
    })))).sort((a, b) => primary(a).localeCompare(primary(b))),
  });
  await writeFile(file, JSON.stringify(catalog, null, 2) + "\n");
  console.log(`Exportado: ${file} (${catalog.categories.length} categorías, ${catalog.services.length} fichas publicadas${textOnly ? "; solo textos, sin archivos" : ""}).`);
}

function matchExisting<T extends Service | ServiceCategory>(docs: T[], source: Category | Entry) {
  // Recognize the two category spellings used before the team's catalogue update.
  // Reuse their records so local photos and existing relationships survive the rename.
  const aliases: Record<string, string> = {
    "limpiezas-puntuales-y-especializadas": "limpiezas-puntuales-y-especializados",
    "mantenimiento-y-conserjeria": "mantenimiento-y-consergeria",
  };
  const key = primary(source);
  const matches = docs.filter((doc) => asObject(doc.slug)[defaultLocale] === key);
  if (!matches.length && "active" in source && aliases[key]) {
    matches.push(...docs.filter((doc) => asObject(doc.slug)[defaultLocale] === aliases[key]));
  }
  if (matches.length > 1) throw new Error(`Hay más de un registro local con el identificador ${primary(source)}.`);
  const match = matches[0];
  for (const locale of locales) {
    const key = source.translations[locale]?.slug;
    if (key && docs.some((doc) => doc.id !== match?.id && asObject(doc.slug)[locale] === key)) {
      throw new Error(`El identificador ${key} (${locale}) ya pertenece a otro registro.`);
    }
  }
  return match;
}

function changes<T extends object>(incoming: T, current: Record<string, unknown>): Partial<T> {
  return Object.fromEntries(Object.entries(incoming).filter(([field, value]) =>
    value !== undefined && !isDeepStrictEqual(value, current[field]),
  )) as Partial<T>;
}

async function importCatalog(payload: Payload, catalog: Catalog) {
  const req = await createLocalReq({}, payload);
  await initTransaction(req);
  try {
    const images = await catalogMediaImporter(payload, req, [
      ...catalog.categories.flatMap(({ image }) => image ?? []),
      ...catalog.services.flatMap(({ coverImage, gallery }) => [...(coverImage ? [coverImage] : []), ...(gallery ?? [])]),
      ...(catalog.heroImage ? [catalog.heroImage] : []),
    ]);
    const categories = await payload.find({ ...query, collection: "service-categories", pagination: false, req });
    const services = await payload.find({ ...query, collection: "services", pagination: false, req });
    const ids = new Map<string, number>();
    let changed = 0;
    for (const entry of catalog.categories) {
      const current = matchExisting(categories.docs, entry);
      const base = entry.translations[defaultLocale]!;
      const settings = {
        active: entry.active, sortOrder: entry.sortOrder,
        image: entry.image && !images.has(idOf(current?.image)) ? await images.import(entry.image) : undefined,
      };
      const doc = current ?? await payload.create({
        collection: "service-categories", locale: defaultLocale, req, data: { ...base, ...settings },
      });
      ids.set(primary(entry), doc.id);
      if (!current) changed++;
      for (const locale of locales) {
        const text = entry.translations[locale];
        if (!text || (!current && locale === defaultLocale)) continue;
        const data = {
          ...changes(text, current ? localeFields(current, locale) : {}),
          ...(locale === defaultLocale && current ? changes(settings, asObject(current)) : {}),
        };
        if (!Object.keys(data).length) continue;
        await payload.update({ collection: "service-categories", id: doc.id, locale, req, fallbackLocale: false, data });
        changed++;
      }
    }
    for (const entry of catalog.categories) {
      const current = matchExisting(categories.docs, entry);
      const parent = entry.parent ? ids.get(entry.parent)! : null;
      if ((idOf(current?.parent) ?? null) === parent) continue;
      await payload.update({
        collection: "service-categories", id: ids.get(primary(entry))!, locale: defaultLocale, req, data: { parent },
      });
      changed++;
    }
    for (const entry of catalog.services) {
      const current = matchExisting(services.docs, entry);
      const latest = current ? (await payload.findVersions({
        ...query, collection: "services", limit: 1, req,
        where: { latest: { equals: true }, parent: { equals: current.id } },
      })).docs[0]?.version ?? current : undefined;
      const draft = latest?._status === "draft";
      const base = entry.translations[defaultLocale]!;
      let gallery: number[] | undefined;
      if (entry.gallery?.length && !latest?.gallery?.some((asset) => images.has(idOf(asset)))) {
        gallery = [];
        for (const asset of entry.gallery) gallery.push(await images.import(asset));
      }
      const settings = {
        category: ids.get(entry.category)!, featured: entry.featured, sortOrder: entry.sortOrder,
        coverImage: entry.coverImage && !images.has(idOf(latest?.coverImage)) ? await images.import(entry.coverImage) : undefined,
        gallery,
      };
      const doc = current ?? await payload.create({
        collection: "services", locale: defaultLocale, req, data: { ...base, ...settings, _status: "published" },
      });
      if (!current) changed++;
      for (const locale of locales) {
        const text = entry.translations[locale];
        if (!text || (!current && locale === defaultLocale)) continue;
        const previous = latest ? localeFields(latest, locale) : {};
        const normalized = {
          ...previous,
          description: portableRichText(previous.description),
          benefits: Array.isArray(previous.benefits) ? previous.benefits.map(({ text }) => ({ text })) : previous.benefits,
        };
        const data = {
          ...changes(text, normalized),
          ...(locale === defaultLocale && latest ? changes(settings, { ...latest, category: idOf(latest.category) }) : {}),
        };
        if ("description" in data) {
          const original = previous.description as Service["description"];
          const root = data.description?.root ?? original?.root;
          const children = keepLocalUploads(data.description?.root.children ?? [], original?.root.children ?? []);
          if (root && (data.description || children.length)) data.description = { root: { ...root, children } };
          if (isDeepStrictEqual(data.description, original ?? null)) delete data.description;
        }
        if (!Object.keys(data).length) continue;
        await payload.update({ collection: "services", id: doc.id, locale, req, draft, fallbackLocale: false, data });
        changed++;
      }
    }
    if (catalog.heroImage) {
      const { docs: [page] } = await payload.find({ ...servicesPage, req });
      if (!page) throw new Error("Falta la página Servicios. Aplica las migraciones e importa las páginas primero.");
      const { docs: [latest] } = await payload.findVersions({
        collection: "pages", depth: 0, limit: 1, req,
        where: { latest: { equals: true }, parent: { equals: page.id } },
      });
      const current = latest?.version ?? page;
      if (!images.has(idOf(current.heroImage))) {
        await payload.update({
          collection: "pages", id: page.id, locale: defaultLocale, req, draft: current._status === "draft",
          data: { heroImage: await images.import(catalog.heroImage) },
        });
        changed++;
      }
    }
    await commitTransaction(req);
    console.log(`Catálogo importado: ${catalog.categories.length} categorías, ${catalog.services.length} fichas. ${changed ? "Se aplicaron cambios." : "Sin cambios."}`);
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}

const payload = await getPayload({ config });
try {
  if (action === "export") await exportCatalog(payload);
  else await importCatalog(payload, readCatalog(JSON.parse(await readFile(file, "utf8"))));
} finally {
  await payload.destroy();
}
