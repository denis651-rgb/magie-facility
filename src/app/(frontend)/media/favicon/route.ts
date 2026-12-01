import config from "@payload-config";
import { storedImagePath } from "@/lib/serve-public-image";
import { getPayload } from "payload";
import sharp from "sharp";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await getPayload({ config });
  const { favicon } = await payload.findGlobal({
    slug: "site-settings",
    depth: 1,
    overrideAccess: true,
  });
  const file = storedImagePath(typeof favicon === "object" ? favicon : undefined);
  if (file) {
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
