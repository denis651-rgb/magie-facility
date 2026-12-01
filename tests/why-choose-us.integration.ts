import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getPayload } from "payload";
import config from "../src/payload.config";

// Ejecutar contra la base local migrada: npm run payload -- run tests/why-choose-us.integration.ts
const payload = await getPayload({ config });
let id: number | undefined;
try {
  const slug = `test-why-${randomUUID()}`;
  const created = await payload.create({
    collection: "pages",
    locale: "es",
    draft: true,
    data: {
      title: "Prueba temporal de diseño",
      slug,
      pageDesign: "why-choose-us",
      whyChooseUs: {
        headline: "Título de prueba",
        benefits: [
          {
            title: "Cuidado",
            description: "Descripción de prueba",
            icon: "seguridad",
          },
        ],
        steps: [{ title: "Escuchar", description: "Descripción del paso" }],
        reviewed: false,
      },
    },
  });
  id = created.id;
  assert.equal(created.pageDesign, "why-choose-us");
  assert.equal(created.whyChooseUs?.benefits?.[0].icon, "seguridad");
  const anonymous = await payload.find({
    collection: "pages",
    overrideAccess: false,
    user: null,
    locale: "es",
    where: { id: { equals: id } },
  });
  assert.equal(anonymous.totalDocs, 0, "El visitante no debe leer borradores");
  await payload.update({
    collection: "pages",
    id,
    locale: "es",
    data: { _status: "published" },
  });
  const published = await payload.find({
    collection: "pages",
    overrideAccess: false,
    user: null,
    locale: "es",
    where: { id: { equals: id } },
  });
  assert.equal(published.totalDocs, 1);
  assert.equal(published.docs[0].slug, slug);
  await assert.rejects(
    payload.update({
      collection: "pages",
      id,
      locale: "es",
      data: {
        whyChooseUs: {
          benefits: Array.from({ length: 7 }, () => ({
            title: "Beneficio",
            description: "Descripción",
          })),
        },
      },
    }),
    "No se deben aceptar más de seis beneficios",
  );
  const german = await payload.findByID({
    collection: "pages",
    id,
    locale: "de",
    fallbackLocale: false,
  });
  assert.ok(
    !german.whyChooseUs?.headline,
    "No se debe presentar español como traducción alemana",
  );
  await payload.update({
    collection: "pages",
    id,
    locale: "es",
    data: { whyChooseUs: { headline: "Título corregido", benefits: [] } },
  });
  const updated = await payload.findByID({
    collection: "pages",
    id,
    locale: "es",
  });
  assert.equal(updated.whyChooseUs?.headline, "Título corregido");
  assert.equal(updated.whyChooseUs?.benefits?.length || 0, 0);
  assert.equal(updated.slug, slug);
  const versions = await payload.findVersions({
    collection: "pages",
    where: { parent: { equals: id } },
  });
  assert.ok(versions.totalDocs > 0);
  console.log(
    "OK: diseño persistido, borrador privado, publicación pública, traducciones independientes, edición y versiones.",
  );
} finally {
  if (id) await payload.delete({ collection: "pages", id });
  await payload.destroy();
}
