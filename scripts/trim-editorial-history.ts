import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import { editorialCollections, trimEditorialHistory } from "../src/lib/editorial-history";
import { withUploadWriteTransaction } from "../src/lib/upload-lifecycle";

const args = process.argv.slice(2);
if (args.some((arg) => arg !== "--apply")) {
  throw new Error("Usa npm run history:prune para revisar o npm run history:prune -- --apply para aplicar.");
}
const apply = args.includes("--apply");

process.env.MAGIE_MEDIA_AUTOCLEANUP = "off";
const { default: config } = await import("../src/payload.config");
const payload = await getPayload({ config });
try {
  const { database, counts } = await withUploadWriteTransaction(payload, async (db) => {
    await db.execute(sql`SET LOCAL lock_timeout = '10s'`);
    const { rows } = await db.execute<{ database: string }>(sql`SELECT current_database() AS database`);
    const counts = [];
    for (const collection of editorialCollections) {
      counts.push({ colección: collection, versiones: await trimEditorialHistory(db, collection, { apply }) });
    }
    return { database: rows[0].database, counts };
  });
  console.log(apply ? `Versiones retiradas de ${database}.` : `Versiones que se retirarían de ${database}.`);
  console.table(counts);
} finally {
  await payload.destroy();
}
