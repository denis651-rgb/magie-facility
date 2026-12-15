import { getPayload } from "payload";
import config from "@payload-config";
import { readPublicImage } from "@/lib/serve-public-image";

export const dynamic = "force-dynamic";
export async function GET() {
  const payload = await getPayload({ config });
  const company = await payload.findGlobal({
    slug: "company-settings",
    depth: 0,
    overrideAccess: true,
  });
  const id = typeof company.logo === "object" ? company.logo?.id : company.logo;
  if (!id) return new Response(null, { status: 404 });
  const media = await payload.findByID({
    collection: "media",
    id,
    overrideAccess: true,
    depth: 0,
    disableErrors: true,
  });
  try {
    const bytes = await readPublicImage(payload, media);
    if (!bytes || !media?.mimeType) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": media.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
