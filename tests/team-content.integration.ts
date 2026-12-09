import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { locales, defaultLocale } from "../src/i18n/config";
import { asObject } from "../scripts/portable-content";

const databaseName = new URL(
  process.env.DATABASE_URL || "postgres://localhost/unknown",
).pathname.slice(1);
if (!/^magie_team_share_test_[a-z0-9_]+$/.test(databaseName))
  throw new Error(
    "Ejecutar únicamente en una base temporal magie_team_share_test_*.",
  );
const mode = process.argv[2] || "verify";
if (!["verify", "prepare-preservation", "verify-preservation"].includes(mode))
  throw new Error("Modo de prueba no válido");
const payload = await getPayload({ config });
const scope = {
  locale: defaultLocale,
  fallbackLocale: false,
  depth: 0,
  pagination: false,
  overrideAccess: true,
} as const;

function contains(actual: unknown, expected: unknown, label: string) {
  // A null override and an empty override both render the default Home labels.
  if (
    label.endsWith(".homeContent") &&
    actual == null &&
    expected &&
    typeof expected === "object" &&
    !Array.isArray(expected) &&
    Object.keys(expected).length === 0
  )
    return;
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), label);
    assert.equal(actual.length, expected.length, label);
    expected.forEach((item, index) =>
      contains(actual[index], item, `${label}[${index}]`),
    );
  } else if (expected && typeof expected === "object") {
    assert.ok(actual && typeof actual === "object", label);
    for (const [key, value] of Object.entries(expected))
      contains(asObject(actual)[key], value, `${label}.${key}`);
  } else assert.deepEqual(actual, expected, label);
}
async function loadJSON(file: string) {
  return JSON.parse(await readFile(file, "utf8"));
}

try {
  const files = (await readdir("page-structures")).filter(
    (file) => file.endsWith(".json") && file !== "contact-settings.json",
  );
  const catalog = await loadJSON("catalog-text.json");
  assert.equal(catalog.heroImage, undefined, "El catálogo de texto no contiene portada");
  for (const category of catalog.categories)
    assert.equal(category.image, undefined, "El catálogo de texto no contiene imágenes de categorías");
  for (const entry of catalog.services) {
    assert.equal(entry.coverImage, undefined, "El catálogo de texto no contiene imágenes de servicios");
    assert.equal(entry.gallery, undefined, "El catálogo de texto no contiene galerías");
  }
  const portfolio = await loadJSON("projects-text.json");
  const pages = await payload.find({ ...scope, collection: "pages" });
  const services = await payload.find({ ...scope, collection: "services" });
  const projects = await payload.find({ ...scope, collection: "projects" });
  const categories = await payload.find({
    ...scope,
    collection: "service-categories",
  });
  const sourceService = catalog.services[0];
  const service = services.docs.find(
    (doc) => doc.slug === sourceService.translations.es.slug,
  )!;
  const project = projects.docs.find(
    (doc) => doc.slug === portfolio.projects[0].translations.es.slug,
  )!;
  const home = pages.docs.find((doc) => doc.pageDesign === "home")!;
  assert.ok(service && project && home);
  if (mode === "prepare-preservation") {
    const storage = path.resolve(process.env.MEDIA_STORAGE_PATH || "");
    assert.ok(
      storage.startsWith(path.resolve(".local") + path.sep),
      "Los archivos de prueba necesitan un directorio aislado en .local",
    );
    const image = await payload.create({
      collection: "media",
      locale: "es",
      filePath: path.resolve(
        "projects-media/tratamiento-abrillantado-suelos-corporativos.jpg",
      ),
      data: { alt: "Imagen local de comprobación" },
    });
    await payload.update({
      collection: "services",
      id: service.id,
      locale: "es",
      data: { coverImage: image.id, gallery: [image.id] },
    });
    await payload.update({
      collection: "projects",
      id: project.id,
      locale: "es",
      data: { gallery: [image.id] },
    });
    await payload.update({
      collection: "service-categories",
      id: service.category as number,
      locale: "es",
      data: { image: image.id },
    });
    await payload.update({
      collection: "pages",
      id: home.id,
      locale: "es",
      data: {
        heroImage: image.id,
        home: home.home?.map((row) => ({
          ...row,
          compareItems: row.compareItems?.map((item, index) =>
            index === 0
              ? { ...item, beforeImage: image.id, afterImage: image.id }
              : item,
          ),
        })),
      },
    });
    await payload.update({
      collection: "services",
      id: service.id,
      locale: "es",
      draft: true,
      data: {
        title: "Borrador de comprobación",
        summary: "Texto de comprobación sin publicar",
      },
    });
    await payload.updateGlobal({
      slug: "company-settings",
      locale: "es",
      data: { email: "equipo-local@example.test" },
    });
    for (const [canonical, legacy] of [
      ["limpiezas-puntuales-y-especializadas", "limpiezas-puntuales-y-especializados"],
      ["mantenimiento-y-conserjeria", "mantenimiento-y-consergeria"],
    ]) {
      const category = categories.docs.find((doc) => doc.slug === canonical);
      assert.ok(category);
      await payload.update({collection: "service-categories", id: category.id, locale: "es", data: {slug: legacy, image: image.id}});
    }
    console.log(
      "PASS: preparadas fotografías, configuración propia y un borrador en la base aislada",
    );
  } else {
    assert.equal(pages.totalDocs, files.length, "Sin páginas duplicadas");
    assert.equal(
      services.totalDocs,
      catalog.services.length,
      "Sin servicios duplicados",
    );
    assert.equal(
      projects.totalDocs,
      portfolio.projects.length,
      "Sin trabajos duplicados",
    );
    assert.equal(
      categories.totalDocs,
      catalog.categories.length,
      "Sin categorías duplicadas",
    );
    for (const file of files) {
      const source = await loadJSON(`page-structures/${file}`);
      for (const locale of locales) {
        const text = source.translations[locale];
        if (!text) continue;
        const found = await payload.find({
          ...scope,
          collection: "pages",
          locale,
          where: { slug: { equals: text.slug } },
        });
        assert.equal(found.totalDocs, 1, `${file}.${locale}`);
        assert.equal(found.docs[0].pageDesign, source.pageDesign);
        contains(found.docs[0], text.editorial, `${file}.${locale}`);
      }
    }
    for (const entry of catalog.services) {
      for (const locale of locales) {
        const text = entry.translations[locale];
        if (!text) continue;
        const found = await payload.find({
          ...scope,
          collection: "services",
          locale,
          where: { slug: { equals: text.slug } },
        });
        assert.equal(found.totalDocs, 1);
        contains(found.docs[0], text, `servicio.${text.slug}.${locale}`);
      }
    }
    for (const entry of portfolio.projects) {
      assert.deepEqual(
        entry.gallery,
        [],
        "La exportación de texto no contiene imágenes",
      );
      for (const locale of locales) {
        const text = entry.translations[locale];
        if (!text) continue;
        const found = await payload.find({
          ...scope,
          collection: "projects",
          locale,
          where: { slug: { equals: text.slug } },
        });
        assert.equal(found.totalDocs, 1);
        contains(found.docs[0], text, `trabajo.${text.slug}.${locale}`);
      }
    }
    const media = await payload.find({ ...scope, collection: "media" });
    assert.equal(
      media.totalDocs,
      mode === "verify-preservation" ? 1 : 0,
      "La importación de texto no crea archivos",
    );
    if (mode === "verify-preservation") {
      const image = media.docs[0];
      for (const slug of ["limpiezas-puntuales-y-especializadas", "mantenimiento-y-conserjeria"]) {
        assert.equal(categories.docs.find((doc) => doc.slug === slug)?.image, image.id, "Se renombra la categoría antigua sin duplicarla ni perder su foto");
      }
      assert.equal(service.coverImage, image.id);
      assert.deepEqual(service.gallery, [image.id]);
      assert.deepEqual(project.gallery, [image.id]);
      assert.equal(
        categories.docs.find((doc) => doc.id === service.category)?.image,
        image.id,
      );
      assert.equal(home.heroImage, image.id);
      assert.equal(home.home?.[0].compareItems?.[0].beforeImage, image.id);
      assert.equal(home.home?.[0].compareItems?.[0].afterImage, image.id);
      // Anonymous reads deliberately ignore draft=true. Inspect the authorized version history.
      const draft = (
        await payload.findVersions({
          collection: "services",
          locale: "es",
          fallbackLocale: false,
          depth: 0,
          limit: 1,
          where: {
            and: [
              { parent: { equals: service.id } },
              { latest: { equals: true } },
            ],
          },
        })
      ).docs[0]?.version;
      assert.ok(draft);
      assert.equal(
        draft._status,
        "draft",
        "El importador conserva el borrador",
      );
      assert.equal(
        draft.title,
        sourceService.translations.es.title,
        "Los textos llegan al borrador",
      );
      const company = await payload.findGlobal({
        slug: "company-settings",
        locale: "es",
        depth: 0,
      });
      assert.equal(
        company.email,
        "equipo-local@example.test",
        "Los datos públicos propios se conservan por defecto",
      );
    }
    console.log(
      `PASS: ${pages.totalDocs} páginas, ${services.totalDocs} servicios, ${projects.totalDocs} trabajos y sus textos en cuatro idiomas${mode === "verify-preservation" ? "; fotos locales, borrador y configuración conservados" : "; sin imágenes ni vídeos"}`,
    );
  }
} finally {
  await payload.destroy();
}
