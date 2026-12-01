import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getPayload } from "payload";
import config from "../src/payload.config";

if (!process.env.DATABASE_URL?.includes("/magie_our_share_test_20261201"))
  throw new Error(
    "Ejecutar solo en la base temporal de prueba indicada en la guía.",
  );
const payload = await getPayload({ config });
function contains(actual: unknown, expected: unknown, path: string) {
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), path);
    assert.equal(actual.length, expected.length, path);
    expected.forEach((item, i) => contains(actual[i], item, `${path}[${i}]`));
  } else if (expected && typeof expected === "object") {
    assert.ok(actual && typeof actual === "object", path);
    for (const [key, value] of Object.entries(expected))
      contains(
        (actual as Record<string, unknown>)[key],
        value,
        `${path}.${key}`,
      );
  } else assert.deepEqual(actual, expected, path);
}
try {
  for (const slug of ["por-que-elegirnos", "contacto"]) {
    const source = JSON.parse(
      await readFile(`page-structures/${slug}.json`, "utf8"),
    );
    for (const locale of ["es", "de", "fr", "it"] as const) {
      const result = await payload.find({
        collection: "pages",
        locale,
        fallbackLocale: false,
        depth: 0,
        where: { slug: { equals: source.translations[locale].slug } },
      });
      assert.equal(result.totalDocs, 1);
      const page = result.docs[0];
      assert.equal(page.heroImage, null);
      assert.equal(page.title, source.translations[locale].title);
      assert.equal(page.pageDesign, source.pageDesign);
      contains(
        page,
        source.translations[locale].editorial,
        `${slug}.${locale}`,
      );
    }
  }
  assert.equal(
    (await payload.count({ collection: "media" })).totalDocs,
    0,
    "No se deben importar imágenes",
  );
  const shared = JSON.parse(
    await readFile("page-structures/contact-settings.json", "utf8"),
  );
  const company = await payload.findGlobal({
    slug: "company-settings",
    depth: 0,
  });
  for (const [key, value] of Object.entries(shared.company)) {
    if (value != null && value !== "")
      contains(company[key as keyof typeof company], value, `empresa.${key}`);
  }
  console.log(
    "OK: nuestras páginas y todos sus textos coinciden en cuatro idiomas, sin imágenes ni IDs dependientes del origen.",
  );
} finally {
  await payload.destroy();
}
