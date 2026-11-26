import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  commitTransaction,
  createLocalReq,
  getPayload,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from "payload";
import { defaultLocale, locales, type Locale } from "../src/i18n/config";
import config from "../src/payload.config";
import type { Page } from "../src/payload-types";

type Translation = { slug: string; title: string };
type Structure = {
  pageDesign: NonNullable<Page["pageDesign"]>;
  showServices: boolean;
  translations: Partial<Record<Locale, Translation>>;
};

const directory = path.resolve("page-structures");
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const designs = ["standard", "about", "services"] as const satisfies readonly Structure["pageDesign"][];
const selection = { title: true, slug: true, pageDesign: true, showServices: true, _status: true } as const;

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function readStructure(value: unknown, slug: string): Structure {
  const data = asObject(value);
  const pageDesign = designs.find((design) => design === data.pageDesign);
  if (!pageDesign || typeof data.showServices !== "boolean") {
    throw new Error(`${slug}: el diseño o la opción de catálogo no es válida.`);
  }
  const translations: Structure["translations"] = {};
  const input = asObject(data.translations);
  for (const locale of locales) {
    if (!(locale in input)) continue;
    const translation = asObject(input[locale]);
    if (
      typeof translation.slug !== "string" || !validSlug.test(translation.slug) ||
      typeof translation.title !== "string" || !translation.title.trim()
    ) {
      throw new Error(`${slug}: el título o la URL de ${locale} no son válidos.`);
    }
    translations[locale] = { slug: translation.slug, title: translation.title };
  }
  if (translations[defaultLocale]?.slug !== slug) {
    throw new Error(`${slug}: el nombre del archivo debe coincidir con la URL en español.`);
  }
  return { pageDesign, showServices: data.showServices, translations };
}

async function findPage(payload: Payload, locale: Locale, slug: string, req?: PayloadRequest) {
  const result = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    depth: 0,
    limit: 1,
    where: { slug: { equals: slug } },
    select: selection,
    req,
  });
  return result.docs[0];
}

async function latestPage(payload: Payload, id: number, req?: PayloadRequest) {
  const result = await payload.findVersions({
    collection: "pages",
    locale: "all",
    fallbackLocale: false,
    depth: 0,
    limit: 1,
    sort: "-updatedAt",
    where: { parent: { equals: id }, latest: { equals: true } },
    select: { version: selection },
    req,
  });
  return result.docs[0]?.version ?? await payload.findByID({
    collection: "pages", id, locale: "all", fallbackLocale: false, depth: 0, select: selection, req,
  });
}

async function exportStructures(payload: Payload, slugs: string[]) {
  const structures = [];
  for (const slug of slugs) {
    const page = await findPage(payload, defaultLocale, slug);
    if (!page) throw new Error(`No se encontró la página con URL en español «${slug}».`);
    const latest = await latestPage(payload, page.id);
    const titles = asObject(latest.title);
    const urls = asObject(latest.slug);
    const translations = Object.fromEntries(
      locales.flatMap((locale) =>
        titles[locale] && urls[locale] ? [[locale, { title: titles[locale], slug: urls[locale] }]] : [],
      ),
    );
    structures.push({
      slug,
      structure: readStructure({
        pageDesign: latest.pageDesign ?? "standard",
        showServices: latest.showServices ?? false,
        translations,
      }, slug),
    });
  }

  await mkdir(directory, { recursive: true });
  for (const { slug, structure } of structures) {
    await writeFile(path.join(directory, `${slug}.json`), JSON.stringify(structure, null, 2) + "\n");
    console.log(`Exportada: page-structures/${slug}.json`);
  }
}

async function importStructure(payload: Payload, slug: string, structure: Structure) {
  const req = await createLocalReq({}, payload);
  await initTransaction(req);
  try {
    const existing = await findPage(payload, defaultLocale, slug, req);
    for (const locale of locales) {
      const translation = structure.translations[locale];
      if (locale === defaultLocale || !translation) continue;
      const owner = await findPage(payload, locale, translation.slug, req);
      if (owner && owner.id !== existing?.id) {
        throw new Error(`${slug}: la URL «${translation.slug}» (${locale}) pertenece a otra página.`);
      }
    }

    const latest = existing && await latestPage(payload, existing.id, req);
    const draft = latest?._status === "draft";
    const layout = { pageDesign: structure.pageDesign, showServices: structure.showServices };
    const label = structure.translations[defaultLocale]!;
    const page = existing ?? await payload.create({
      collection: "pages", req, locale: defaultLocale, depth: 0,
      data: { ...layout, ...label, _status: "published" },
    });
    const titles = asObject(latest?.title);
    const urls = asObject(latest?.slug);
    let changed = !existing;

    for (const locale of locales) {
      const translation = structure.translations[locale];
      const missingTitle = translation && !titles[locale];
      const missingSlug = translation && !urls[locale];
      const layoutChanged = locale === defaultLocale && latest &&
        ((latest.pageDesign ?? "standard") !== layout.pageDesign ||
          (latest.showServices ?? false) !== layout.showServices);
      if (locale === defaultLocale && !existing) continue;
      if (!layoutChanged && !missingTitle && !missingSlug) continue;
      await payload.update({
        collection: "pages", id: page.id, req, locale, draft, fallbackLocale: false, depth: 0,
        data: {
          ...(layoutChanged ? layout : {}),
          ...(missingTitle ? { title: translation.title } : {}),
          ...(missingSlug ? { slug: translation.slug } : {}),
        },
      });
      changed = true;
    }

    await commitTransaction(req);
    const result = !existing ? "Creada" : changed ? "Actualizada" : "Sin cambios";
    console.log(`${result}: /es/paginas/${slug}${draft && changed ? " (borrador)" : ""}`);
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}

async function importStructures(payload: Payload, slugs: string[]) {
  if (!slugs.length) {
    const files = await readdir(directory).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    slugs = files.filter((file) => file.endsWith(".json")).map((file) => file.slice(0, -5)).sort();
  }
  if (!slugs.length) console.log("Todavía no hay archivos en page-structures/.");

  const structures = await Promise.all(slugs.map(async (slug) => {
    if (!validSlug.test(slug)) throw new Error(`URL no válida: ${slug}`);
    const data = JSON.parse(await readFile(path.join(directory, `${slug}.json`), "utf8"));
    return { slug, structure: readStructure(data, slug) };
  }));
  for (const { slug, structure } of structures) await importStructure(payload, slug, structure);
}

const [action, ...args] = process.argv.slice(2);
const slugs = [...new Set(args)];
if (slugs.some((slug) => !validSlug.test(slug)) || (action === "export" && !slugs.length)) {
  throw new Error("Indica los identificadores en español, por ejemplo: servicios sobre-nosotros.");
}
const payload = await getPayload({ config });
try {
  if (action === "export") await exportStructures(payload, slugs);
  else if (action === "import") await importStructures(payload, slugs);
  else throw new Error("Usa pages:export o pages:import.");
} finally {
  await payload.destroy();
}
