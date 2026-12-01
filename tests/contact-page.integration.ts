import assert from "node:assert/strict";
import { getPayload } from "payload";
import config from "../src/payload.config";

const payload = await getPayload({ config });
try {
  for (const locale of ["es", "de", "fr", "it"] as const) {
    const result = await payload.find({
      collection: "pages",
      locale,
      fallbackLocale: false,
      draft: false,
      where: { pageDesign: { equals: "contact" } },
      depth: 0,
    });
    assert.equal(
      result.totalDocs,
      1,
      "Debe existir una sola página de Contacto",
    );
    const page = result.docs[0];
    assert.equal(page._status, "published");
    assert.ok(page.title);
    const previous = await payload.findGlobal({
      slug: "contact-page",
      locale,
      fallbackLocale: false,
      depth: 0,
    });
    for (const [key, value] of Object.entries(previous)) {
      if (["id", "createdAt", "updatedAt", "globalType"].includes(key))
        continue;
      if (value != null)
        assert.deepEqual(
          page.contact?.[key as keyof NonNullable<typeof page.contact>],
          value,
          `${locale}: preservar ${key}`,
        );
    }
    const publicResult = await payload.find({
      collection: "pages",
      locale,
      user: null,
      overrideAccess: false,
      where: { id: { equals: page.id } },
      depth: 0,
    });
    assert.equal(publicResult.totalDocs, 1);
  }
  const privateSettings = await payload
    .findGlobal({ slug: "contact-page", overrideAccess: false, user: null })
    .catch(() => null);
  assert.equal(
    privateSettings,
    null,
    "La configuración histórica no es pública",
  );
  console.log(
    "Contacto migrado, publicado y conservado en los cuatro idiomas; acceso público verificado.",
  );
} finally {
  await payload.destroy();
}
