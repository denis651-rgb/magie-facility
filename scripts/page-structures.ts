import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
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
import {
  asObject,
  keepLocalUploads,
  keepLocalHome,
  portableRichText,
} from "./portable-content";

import { extraEditorial } from "./extra-page-editorial";
import {cleanHomeContent} from '../src/lib/home-content';

type Editorial = Pick<
  Page,
  | "content"
  | "seoTitle"
  | "seoDescription"
  | "home"
  | "homeContent"
  | "about"
  | "servicesContent"
  | "projectsContent"
  | "whyChooseUs"
  | "contact"
>;
type Translation = { slug: string; title: string; editorial?: Editorial };
type Structure = {
  pageDesign: NonNullable<Page["pageDesign"]>;
  showServices: boolean;
  translations: Partial<Record<Locale, Translation>>;
};

const directory = path.resolve("page-structures");
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const designs = [
  "home",
  "standard",
  "about",
  "services",
  "projects",
  "why-choose-us",
  "contact",
] as const satisfies readonly Structure["pageDesign"][];
const selection = {
  title: true,
  slug: true,
  pageDesign: true,
  showServices: true,
  _status: true,
  content: true,
  seoTitle: true,
  seoDescription: true,
  home: true,
  homeContent: true,
  about: true,
  servicesContent: true,
  projectsContent: true,
  whyChooseUs: true,
  contact: true,
} as const;
const homeText = [
  "headline", "intro", "purposeEyebrow", "purposeTitle", "purposeIntro",
  "missionTitle", "missionText", "visionTitle", "visionText",
  "compareEyebrow", "compareTitle", "compareIntro", "compareBeforeLabel", "compareAfterLabel",
  "serviceTitle", "sectorsTitle", "sectorsIntro",
  "whyEyebrow", "whyTitle", "whyText", "projectText",
  "testimonialsTitle", "testimonialsIntro", "processEyebrow", "processTitle",
  "coverageTitle", "coverageIntro", "guaranteeTitle", "guaranteeText",
  "quoteEyebrow", "quoteTitle", "quoteIntro", "quoteBadge",
  "quoteNameLabel", "quoteNamePlaceholder", "quotePhoneLabel", "quotePhonePlaceholder",
  "quoteCantonLabel", "quoteCantonPlaceholder", "quoteServiceLabel", "quoteServicePlaceholder",
  "quoteMessageLabel", "quoteMessagePlaceholder", "quoteSubmitButton", "quoteDisclaimer", "quoteWhatsAppPrompt",
] as const;
const aboutText = [
  "bannerTitle",
  "bannerSubtitle",
  "introTitle",
  "introText",
  "buttonLabel",
  "statsTitle",
  "experienceValue",
  "experienceLabel",
  "citiesValue",
  "citiesLabel",
  "trainedStaffValue",
  "trainedStaffLabel",
  "valuesTitle",
  "purposeTitle",
  "missionTitle",
  "mission",
  "visionTitle",
  "vision",
] as const;
const servicesText = [
  "heroEyebrow",
  "heroTitle",
  "heroSubtitle",
  "introTitle",
  "introText",
  "approachTitle",
  "approachText",
  "catalogTitle",
  "catalogIntro",
  "allLabel",
  "readLabel",
  "emptyText",
  "quoteTitle",
  "quoteText",
  "quoteLabel",
  "quoteMessage",
] as const;
const projectsText = [
  "eyebrow",
  "title",
  "intro",
  "countLabel",
  "servicesLabel",
  "projectContactLabel",
  "projectQuoteMessage",
  "relatedMediaLabel",
  "openPhotoLabel",
  "emptyTitle",
  "emptyText",
  "contactTitle",
  "contactText",
  "contactLabel",
] as const;
function textFields(source: Record<string, unknown>, keys: readonly string[]) {
  return Object.fromEntries(
    keys.flatMap((key) =>
      typeof source[key] === "string" || source[key] === null
        ? [[key, source[key]]]
        : [],
    ),
  );
}

function arrayItems<T>(
  value: unknown,
  mapItem: (item: Record<string, unknown>) => T | undefined,
): T[] | null | undefined {
  if (value === null) return null;
  if (!Array.isArray(value)) return undefined;
  return value.flatMap((entry) => {
    const mapped = mapItem(asObject(entry));
    return mapped ? [mapped] : [];
  });
}

function readEditorial(value: unknown): Editorial {
  const data = asObject(value);
  const editorial: Editorial = textFields(data, ["seoTitle", "seoDescription"]);
  if (data.homeContent !== undefined) editorial.homeContent=cleanHomeContent(data.homeContent);
  const content = portableRichText(data.content);
  if (content !== undefined) editorial.content = content;

  const homeRaw = Array.isArray(data.home) ? asObject(data.home[0]) : asObject(data.home);
  const homeFields: NonNullable<Page["home"]>[number] = textFields(homeRaw, homeText);
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);
  const pairArray = (raw: unknown) =>
    arrayItems(raw, (item) => {
      const t = str(item.title);
      const x = str(item.text);
      return t && x ? { title: t, text: x } : undefined;
    });
  const labelArray = (raw: unknown) =>
    arrayItems(raw, (item) => {
      const label = str(item.label);
      return label ? { label } : undefined;
    });
  const pillars = pairArray(homeRaw.pillars);
  if (pillars !== undefined) homeFields.pillars = pillars;
  const qualities = pairArray(homeRaw.qualities);
  if (qualities !== undefined) homeFields.qualities = qualities;
  const steps = pairArray(homeRaw.steps);
  if (steps !== undefined) homeFields.steps = steps;
  const cantons = labelArray(homeRaw.cantons);
  if (cantons !== undefined) homeFields.cantons = cantons;
  const quoteServices = labelArray(homeRaw.quoteServices);
  if (quoteServices !== undefined) homeFields.quoteServices = quoteServices;
  const sectors = arrayItems(homeRaw.sectors, (item) => {
    const tag = str(item.tag);
    const t = str(item.title);
    const description = str(item.description);
    return tag && t && description ? { tag, title: t, description } : undefined;
  });
  if (sectors !== undefined) homeFields.sectors = sectors;
  const compareItems = arrayItems(homeRaw.compareItems, (item) => {
    const tag = str(item.tag);
    const t = str(item.title);
    const description = str(item.description);
    if (!tag || !t || !description) return undefined;
    return {
      tag,
      title: t,
      description,
      ...(typeof item.beforeAlt === "string" || item.beforeAlt === null ? { beforeAlt: item.beforeAlt } : {}),
      ...(typeof item.afterAlt === "string" || item.afterAlt === null ? { afterAlt: item.afterAlt } : {}),
    };
  });
  if (compareItems !== undefined) homeFields.compareItems = compareItems;
  const testimonials = arrayItems(homeRaw.testimonials, (item) => {
    const name = str(item.name);
    const role = str(item.role);
    const location = str(item.location);
    const text = str(item.text);
    if (!name || !role || !location || !text) return undefined;
    return {
      name,
      role,
      location,
      text,
      rating: typeof item.rating === "number" ? item.rating : 5,
    };
  });
  if (testimonials !== undefined) homeFields.testimonials = testimonials;
  if (Object.keys(homeFields).length) editorial.home = [homeFields];

  const about = asObject(data.about);
  const aboutFields: NonNullable<Page["about"]> = textFields(about, aboutText);
  if (about.sectionCopy && typeof about.sectionCopy === "object" && !Array.isArray(about.sectionCopy)) {
    aboutFields.sectionCopy = textFields(about.sectionCopy as Record<string, unknown>, [
      "bannerTagline", "statsIntro", "valuesIntro", "purposeEyebrow", "purposeIntro",
      "commitmentTitle", "commitmentQuote",
    ]);
  }
  if (about.bannerMedia === "image" || about.bannerMedia === "video")
    aboutFields.bannerMedia = about.bannerMedia;
  if (typeof about.bannerVideoUrl === "string" || about.bannerVideoUrl === null)
    aboutFields.bannerVideoUrl = about.bannerVideoUrl;
  if (about.introMedia === "images" || about.introMedia === "video")
    aboutFields.introMedia = about.introMedia;
  if (typeof about.introVideoUrl === "string" || about.introVideoUrl === null)
    aboutFields.introVideoUrl = about.introVideoUrl;
  if (typeof about.statsEnabled === "boolean") aboutFields.statsEnabled = about.statsEnabled;
  if (typeof about.approved === "boolean" || about.approved === null)
    aboutFields.approved = about.approved;
  if (about.values === null) aboutFields.values = null;
  else if (Array.isArray(about.values)) {
    aboutFields.values = about.values.flatMap((value) => {
      const { label } = asObject(value);
      return typeof label === "string" && label.trim() ? [{ label }] : [];
    });
  }
  if (Object.keys(aboutFields).length) editorial.about = aboutFields;

  const services = asObject(data.servicesContent);
  const servicesFields: NonNullable<Page["servicesContent"]> = textFields(
    services,
    servicesText,
  );
  if (services.sectionCopy && typeof services.sectionCopy === "object" && !Array.isArray(services.sectionCopy)) {
    servicesFields.sectionCopy = textFields(services.sectionCopy as Record<string, unknown>, [
      "heroDescription", "exploreLabel", "categoryAction", "resultsTitle", "resultsIntro", "quoteEyebrow", "quoteNote",
    ]);
  }
  if (
    typeof services.heroOverlay === "number" ||
    services.heroOverlay === null
  ) {
    servicesFields.heroOverlay = services.heroOverlay;
  }
  if (
    typeof services.heroParallax === "boolean" ||
    services.heroParallax === null
  ) {
    servicesFields.heroParallax = services.heroParallax;
  }
  if (Object.keys(servicesFields).length)
    editorial.servicesContent = servicesFields;

  const projects = asObject(data.projectsContent);
  const projectsFields: NonNullable<Page["projectsContent"]> = textFields(
    projects,
    projectsText,
  );
  if (Object.keys(projectsFields).length)
    editorial.projectsContent = projectsFields;
  return { ...editorial, ...extraEditorial(data) };
}

function localizedEditorial(
  page: Partial<Page> | undefined,
  locale: Locale,
): Editorial {
  const localizedGroup = (group: unknown) =>
    Object.fromEntries(
      Object.entries(asObject(group)).map(([field, value]) => [
        field,
        asObject(value)[locale],
      ]),
    );
  return readEditorial({
    content: asObject(page?.content)[locale],
    seoTitle: asObject(page?.seoTitle)[locale],
    seoDescription: asObject(page?.seoDescription)[locale],
    home: page?.pageDesign === "home" ? asObject(page?.home)[locale] : undefined,
    homeContent: page?.pageDesign === 'home' ? asObject(page?.homeContent)[locale] : undefined,
    about: {
      ...localizedGroup(page?.about),
      statsEnabled: page?.about?.statsEnabled,
      ...(locale === defaultLocale && {
        bannerMedia: page?.about?.bannerMedia,
        bannerVideoUrl: page?.about?.bannerVideoUrl,
        introMedia: page?.about?.introMedia,
        introVideoUrl: page?.about?.introVideoUrl,
      }),
    },
    servicesContent: {
      ...localizedGroup(page?.servicesContent),
      ...(locale === defaultLocale
        ? {
            heroOverlay: page?.servicesContent?.heroOverlay,
            heroParallax: page?.servicesContent?.heroParallax,
          }
        : {}),
    },
    projectsContent: localizedGroup(page?.projectsContent),
    ...(page?.pageDesign === "why-choose-us"
      ? { whyChooseUs: localizedGroup(page.whyChooseUs) }
      : {}),
    ...(page?.pageDesign === "contact"
      ? {
          contact: {
            ...localizedGroup(page.contact),
            ...(locale === defaultLocale
              ? {
                  submissionChannel: page.contact?.submissionChannel,
                  showSocial: page.contact?.showSocial,
                  showFaq: page.contact?.showFaq,
                  showVisit: page.contact?.showVisit,
                  showMap: page.contact?.showMap,
                }
              : {}),
          },
        }
      : {}),
  });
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
      typeof translation.slug !== "string" ||
      !validSlug.test(translation.slug) ||
      typeof translation.title !== "string" ||
      !translation.title.trim()
    ) {
      throw new Error(
        `${slug}: el título o la URL de ${locale} no son válidos.`,
      );
    }
    const editorial = readEditorial(translation.editorial);
    translations[locale] = {
      slug: translation.slug,
      title: translation.title,
      ...(Object.keys(editorial).length ? { editorial } : {}),
    };
  }
  if (translations[defaultLocale]?.slug !== slug) {
    throw new Error(
      `${slug}: el nombre del archivo debe coincidir con la URL en español.`,
    );
  }
  return { pageDesign, showServices: data.showServices, translations };
}

async function findPage(
  payload: Payload,
  locale: Locale,
  slug: string,
  req?: PayloadRequest,
) {
  const result = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    depth: 0,
    limit: 1,
    where: { slug: { equals: slug } },
    select: { slug: true },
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
  return (
    result.docs[0]?.version ??
    (await payload.findByID({
      collection: "pages",
      id,
      locale: "all",
      fallbackLocale: false,
      depth: 0,
      select: selection,
      req,
    }))
  );
}

async function exportStructures(payload: Payload, slugs: string[]) {
  const structures = [];
  for (const slug of slugs) {
    const page = await findPage(payload, defaultLocale, slug);
    if (!page)
      throw new Error(`No se encontró la página con URL en español «${slug}».`);
    const latest = await latestPage(payload, page.id);
    const titles = asObject(latest.title);
    const urls = asObject(latest.slug);
    const translations = Object.fromEntries(
      locales.flatMap((locale) =>
        titles[locale] && urls[locale]
          ? [
              [
                locale,
                {
                  title: titles[locale],
                  slug: urls[locale],
                  editorial: localizedEditorial(latest, locale),
                },
              ],
            ]
          : [],
      ),
    );
    structures.push({
      slug,
      structure: readStructure(
        {
          pageDesign: latest.pageDesign ?? "standard",
          showServices: latest.showServices ?? false,
          translations,
        },
        slug,
      ),
    });
  }

  await mkdir(directory, { recursive: true });
  for (const { slug, structure } of structures) {
    await writeFile(
      path.join(directory, `${slug}.json`),
      JSON.stringify(structure, null, 2) + "\n",
    );
    console.log(`Exportada: page-structures/${slug}.json`);
  }
}

async function importStructure(
  payload: Payload,
  slug: string,
  structure: Structure,
) {
  const req = await createLocalReq({}, payload);
  await initTransaction(req);
  try {
    const existing = await findPage(payload, defaultLocale, slug, req);
    for (const locale of locales) {
      const translation = structure.translations[locale];
      if (locale === defaultLocale || !translation) continue;
      const owner = await findPage(payload, locale, translation.slug, req);
      if (owner && owner.id !== existing?.id) {
        throw new Error(
          `${slug}: la URL «${translation.slug}» (${locale}) pertenece a otra página.`,
        );
      }
    }

    const latest = existing && (await latestPage(payload, existing.id, req));
    const draft = latest?._status === "draft";
    const layout = {
      pageDesign: structure.pageDesign,
      showServices: structure.showServices,
    };
    const label = structure.translations[defaultLocale]!;
    const page =
      existing ??
      (await payload.create({
        collection: "pages",
        req,
        locale: defaultLocale,
        depth: 0,
        data: {
          ...layout,
          slug: label.slug,
          title: label.title,
          ...label.editorial,
          _status: "published",
        },
      }));
    const titles = asObject(latest?.title);
    const urls = asObject(latest?.slug);
    let changed = !existing;

    for (const locale of locales) {
      const translation = structure.translations[locale];
      const missingTitle = translation && !titles[locale];
      const missingSlug = translation && !urls[locale];
      const layoutChanged =
        locale === defaultLocale &&
        latest &&
        ((latest.pageDesign ?? "standard") !== layout.pageDesign ||
          (latest.showServices ?? false) !== layout.showServices);
      if (locale === defaultLocale && !existing) continue;
      const editorial = translation?.editorial;
      const current = localizedEditorial(latest || undefined, locale);
      const editorialChanges: Editorial = {};
      if (editorial) {
        for (const field of ["seoTitle", "seoDescription"] as const) {
          if (
            field in editorial &&
            !isDeepStrictEqual(editorial[field], current[field])
          ) {
            Object.assign(editorialChanges, { [field]: editorial[field] });
          }
        }
        if (
          "content" in editorial &&
          !isDeepStrictEqual(editorial.content, current.content)
        ) {
          const previous = asObject(latest && latest.content)[
            locale
          ] as Page["content"];
          const incoming = editorial.content;
          const root = incoming?.root ?? previous?.root;
          const children = keepLocalUploads(
            incoming?.root.children ?? [],
            previous?.root.children ?? [],
          );
          const merged =
            root && (incoming || children.length)
              ? { root: { ...root, children } }
              : null;
          if (!isDeepStrictEqual(merged, previous ?? null))
            editorialChanges.content = merged;
        }
        if ("home" in editorial && !isDeepStrictEqual(editorial.home, current.home)) {
          editorialChanges.home = keepLocalHome(editorial.home, asObject(latest?.home)[locale]);
        }
        if ("homeContent" in editorial) {
          const changes = Object.entries(cleanHomeContent(editorial.homeContent)).filter(([key, value]) => value !== asObject(current.homeContent)[key]);
          if (changes.length) editorialChanges.homeContent = { ...asObject(current.homeContent), ...Object.fromEntries(changes) };
        }
        for (const group of [
          "about",
          "servicesContent",
          "projectsContent",
          "whyChooseUs",
          "contact",
        ] as const) {
          const previous = asObject(current[group]);
          const changedFields = Object.entries(
            asObject(editorial[group]),
          ).filter(
            ([field, value]) => !isDeepStrictEqual(value, previous[field]),
          );
          if (changedFields.length)
            Object.assign(editorialChanges, {
              [group]: Object.fromEntries(changedFields),
            });
        }
      }
      if (
        !layoutChanged &&
        !missingTitle &&
        !missingSlug &&
        !Object.keys(editorialChanges).length
      )
        continue;
      await payload.update({
        collection: "pages",
        id: page.id,
        req,
        locale,
        draft,
        fallbackLocale: false,
        depth: 0,
        data: {
          ...(layoutChanged ? layout : {}),
          ...(missingTitle ? { title: translation.title } : {}),
          ...(missingSlug ? { slug: translation.slug } : {}),
          ...editorialChanges,
        },
      });
      changed = true;
    }

    await commitTransaction(req);
    const result = !existing
      ? "Creada"
      : changed
        ? "Actualizada"
        : "Sin cambios";
    console.log(
      `${result}: /es/paginas/${slug}${draft && changed ? " (borrador)" : ""}`,
    );
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}

async function importStructures(payload: Payload, slugs: string[]) {
  if (!slugs.length) {
    const files = await readdir(directory).catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return [];
        throw error;
      },
    );
    slugs = files
      .filter(
        (file) => file.endsWith(".json") && file !== "contact-settings.json",
      )
      .map((file) => file.slice(0, -5))
      .sort();
  }
  if (!slugs.length)
    console.log("Todavía no hay archivos en page-structures/.");

  const structures = await Promise.all(
    slugs.map(async (slug) => {
      if (!validSlug.test(slug)) throw new Error(`URL no válida: ${slug}`);
      const data = JSON.parse(
        await readFile(path.join(directory, `${slug}.json`), "utf8"),
      );
      return { slug, structure: readStructure(data, slug) };
    }),
  );
  for (const { slug, structure } of structures)
    await importStructure(payload, slug, structure);
}

const [action, ...args] = process.argv.slice(2);
const allPages = action === "export" && args.length === 1 && args[0] === "--all";
const slugs = allPages ? [] : [...new Set(args)];
if (
  slugs.some((slug) => !validSlug.test(slug)) ||
  (action === "export" && !allPages && !slugs.length)
) {
  throw new Error(
    "Indica los identificadores en español, por ejemplo: servicios sobre-nosotros.",
  );
}
const payload = await getPayload({ config });
try {
  if (action === "export") {
    if (allPages) {
      const pages = await payload.find({collection:"pages",locale:defaultLocale,fallbackLocale:false,depth:0,pagination:false,sort:"slug"});
      for (const page of pages.docs) if (typeof page.slug === "string" && validSlug.test(page.slug)) slugs.push(page.slug);
      if (!slugs.length) throw new Error("No hay páginas con identificador en español para exportar.");
    }
    await exportStructures(payload, slugs);
  }
  else if (action === "import") await importStructures(payload, slugs);
  else throw new Error("Usa pages:export o pages:import.");
} finally {
  await payload.destroy();
}
