import config from "@payload-config";
import { servePublicImage } from "@/lib/serve-public-image";
import { getPayload } from "payload";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const payload = await getPayload({ config });
  const { logo } = await payload.findGlobal({
    slug: "company-settings",
    depth: 1,
    overrideAccess: true,
  });
  const image = await servePublicImage(payload, request, typeof logo === "object" ? logo : undefined);
  if (image.status !== 404) return image;
  return new Response(null, {
    status: 307,
    headers: { Location: "/images/magie-logo.jpg", "Cache-Control": "no-store" },
  });
}
