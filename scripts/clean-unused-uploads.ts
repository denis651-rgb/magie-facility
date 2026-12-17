import { getPayload } from "payload";
import config from "../src/payload.config";
import { cleanUnusedUploads } from "../src/lib/media-cleanup";

const payload = await getPayload({ config });
try {
  const { records, files } = await cleanUnusedUploads(payload);
  console.log(`Archivos sin uso retirados de la biblioteca: ${records}. Archivos de disco procesados: ${files}.`);
} finally {
  await payload.destroy();
}
