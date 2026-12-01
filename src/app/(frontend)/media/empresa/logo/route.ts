import { getPayload } from "payload";
import config from "@payload-config";
import { readFile } from "node:fs/promises";
import path from "node:path";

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
  if (
    !media?.filename ||
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
      media.mimeType || "",
    )
  )
    return new Response(null, { status: 404 });
  const root = path.resolve(
    payload.collections.media.config.upload.staticDir || "media",
  );
  const file = path.resolve(root, media.filename);
  if (path.dirname(file) !== root) return new Response(null, { status: 404 });
  try {
    return new Response(await readFile(file), {
      headers: {
        "Content-Type": media.mimeType!,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
