import { up as ensureProjectsSchema } from "./20261201_191623_projects_page_design";
import { up as ensureHomeSchema } from "./20261201_214140_home_page_design";
import { up as ensureHomeVisualSchema } from "./20261204_172620_home_visual_content";
import type { MigrateUpArgs, MigrateDownArgs } from "@payloadcms/db-postgres";
import type { Page } from "../payload-types";

// Separate transaction: PostgreSQL must commit the new page-design enum first.
export async function up(args: MigrateUpArgs): Promise<void> {
  const { payload, req } = args;
  // Later idempotent DDL is required by the current Payload config used below.
  await ensureProjectsSchema(args);
  await ensureHomeSchema(args);
  await ensureHomeVisualSchema(args);
  const existing = await payload.find({
    collection: "pages",
    where: { pageDesign: { equals: "contact" } },
    limit: 1,
    depth: 0,
    req,
  });
  if (existing.docs.length) return;
  const titles = {
    es: "Contacto",
    de: "Kontakt",
    fr: "Contact",
    it: "Contatti",
  } as const;
  let id: number | undefined;
  for (const locale of ["es", "de", "fr", "it"] as const) {
    const previous = await payload.findGlobal({
      slug: "contact-page",
      locale,
      fallbackLocale: false,
      depth: 0,
      req,
    });
    const { id: oldID, createdAt, updatedAt, ...contact } = previous;
    const data = {
      title: titles[locale],
      slug: titles[locale].toLowerCase(),
      pageDesign: "contact" as const,
      contact: contact as Page["contact"],
      _status: "published" as const,
    };
    if (id === undefined) {
      const page = await payload.create({
        collection: "pages",
        locale,
        data,
        draft: false,
        depth: 0,
        req,
      });
      id = page.id;
    } else {
      await payload.update({
        collection: "pages",
        id,
        locale,
        data,
        draft: false,
        depth: 0,
        req,
      });
    }
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  // Preserve the migrated page and its edits; rollback requires an explicit data decision.
  payload.logger.warn(
    "Contacto se conserva en Páginas. Revisa sus datos antes de revertir la migración de estructura.",
  );
}
