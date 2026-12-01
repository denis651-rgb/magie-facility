import { getPayload } from "payload";
import config from "../src/payload.config";
import { whyTranslations } from "./why-choose-us-translations";
import type { Page } from "../src/payload-types";

const payload = await getPayload({ config });
try {
  const slug = process.argv[2];
  if (!slug) throw new Error("Indica el identificador español de la página.");
  const found = await payload.find({
    collection: "pages",
    locale: "es",
    fallbackLocale: false,
    depth: 0,
    where: {
      and: [
        { slug: { equals: slug } },
        { pageDesign: { equals: "why-choose-us" } },
      ],
    },
  });
  if (found.totalDocs !== 1)
    throw new Error("No se encontró una única página con ese diseño y URL.");
  const original = found.docs[0];
  for (const locale of ["de", "fr", "it"] as const) {
    const current = await payload.findByID({
      collection: "pages",
      id: original.id,
      locale,
      fallbackLocale: false,
      depth: 0,
      draft: false,
    });
    const translated = whyTranslations[locale];
    const missing = Object.fromEntries(
      Object.entries(translated.content).filter(([key]) => {
        const value =
          current.whyChooseUs?.[key as keyof NonNullable<Page["whyChooseUs"]>];
        return (
          value == null ||
          (typeof value === "string" && !value.trim()) ||
          (Array.isArray(value) && value.length === 0)
        );
      }),
    );
    const title = current.title?.trim() ? current.title : translated.title;
    const localizedSlug = current.slug?.trim() ? current.slug : translated.slug;
    if (
      !Object.keys(missing).length &&
      title === current.title &&
      localizedSlug === current.slug
    )
      continue;
    await payload.update({
      collection: "pages",
      id: original.id,
      locale,
      draft: false,
      depth: 0,
      data: {
        title,
        slug: localizedSlug,
        whyChooseUs: { ...current.whyChooseUs, ...missing },
        _status: original._status,
      },
    });
    console.log(
      `${locale}: completados los campos vacíos; traducciones existentes conservadas.`,
    );
  }
} finally {
  await payload.destroy();
}
