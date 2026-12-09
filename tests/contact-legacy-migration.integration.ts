import assert from "node:assert/strict";
import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "../src/payload.config";

const databaseName = new URL(process.env.DATABASE_URL || "postgres://localhost/unknown").pathname.slice(1);
if (!/^magie_team_share_test_[a-z0-9_]+$/.test(databaseName))
  throw new Error("Ejecutar únicamente en una base temporal magie_team_share_test_*.");
const mode = process.argv[2] || "verify";
if (!["prepare", "verify"].includes(mode)) throw new Error("Modo no válido");
const payload = await getPayload({ config });
try {
  if (mode === "prepare") {
    // Run after contact_in_pages but before copy_contact_to_pages. Later
    // Home, FAQ and About columns intentionally do not exist yet.
    const db = payload.db.drizzle;
    const existing = await db.execute(sql`SELECT id FROM contact_page`);
    assert.equal(existing.rows.length, 0, "No sobrescribir un contacto existente");
    const contact = (await db.execute<{ id: number }>(sql`
      INSERT INTO contact_page (submission_channel, show_social)
      VALUES ('email', false) RETURNING id
    `)).rows[0];
    for (const locale of ["es", "de", "fr", "it"]) {
      await db.execute(sql`
        INSERT INTO contact_page_locales (_parent_id, _locale, title, intro, message_prefix)
        VALUES (${contact.id}, ${locale}::_locales, ${`Título anterior ${locale}`},
          ${`Primera línea ${locale}\nSegunda línea`}, ${`Saludo ${locale}`})
      `);
    }
    console.log("PASS: preparado contacto antiguo sin las columnas posteriores");
  } else {
    for (const locale of ["es", "de", "fr", "it"] as const) {
      const result = await payload.find({
        collection: "pages", locale, depth: 0, fallbackLocale: false,
        where: { pageDesign: { equals: "contact" } },
      });
      assert.equal(result.totalDocs, 1, "Una sola página de Contacto");
      const page = result.docs[0];
      assert.equal(page._status, "published");
      assert.equal(page.contact?.title, `Título anterior ${locale}`);
      assert.equal(page.contact?.intro, `Primera línea ${locale}\nSegunda línea`);
      assert.equal(page.contact?.messagePrefix, `Saludo ${locale}`);
      assert.equal(page.contact?.submissionChannel, "email");
      assert.equal(page.contact?.showSocial, false);
      const versions = await payload.findVersions({
        collection: "pages", locale, depth: 0, fallbackLocale: false,
        where: { and: [{ parent: { equals: page.id } }, { latest: { equals: true } }] },
      });
      assert.equal(versions.totalDocs, 1);
      assert.equal(versions.docs[0].version.contact?.title, `Título anterior ${locale}`);
    }
    console.log("PASS: migración de Contacto conserva textos, saltos, opciones y versión publicada en cuatro idiomas");
  }
} finally {
  await payload.destroy();
}
