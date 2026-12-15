import config from "@payload-config";
import { readPublicImage } from "@/lib/serve-public-image";
import { getPayload } from "payload";
import sharp from "sharp";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await getPayload({ config });
  const [{ logo }, { favicon }] = await Promise.all([
    payload.findGlobal({ slug: "company-settings", depth: 0, select: { logo: true }, overrideAccess: true }),
    payload.findGlobal({ slug: "site-settings", depth: 0, select: { favicon: true }, overrideAccess: true }),
  ]);
  for (const candidate of [logo, favicon]) {
    const id = typeof candidate === "object" ? candidate?.id : candidate;
    if (!id) continue;
    const media = await payload.findByID({
      collection: "media",
      id,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
    });
    const file = await readPublicImage(payload, media).catch(() => undefined);
    if (!file) continue;
    const png = await sharp(file).autoOrient().resize(64, 64, {
      fit: "contain",
      background: "#00000000",
    }).png().toBuffer().catch(() => null);
    if (png) return new Response(new Uint8Array(png), {
      headers: { "Content-Type": "image/png", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  }
  return new Response(null, {
    status: 307,
    headers: { Location: "/icons/magie-favicon.png", "Cache-Control": "no-store" },
  });
}
