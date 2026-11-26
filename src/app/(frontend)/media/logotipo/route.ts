import config from "@payload-config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPayload } from "payload";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await getPayload({ config });
  const { logo } = await payload.findGlobal({
    slug: "company-settings",
    depth: 1,
    overrideAccess: true,
  });
  if (!logo || typeof logo !== "object" || !logo.filename || !logo.mimeType ||
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(logo.mimeType)) {
    return new Response(null, { status: 404 });
  }

  const root = path.resolve(payload.collections.media.config.upload.staticDir || "media");
  const file = path.resolve(root, logo.filename);
  if (path.dirname(file) !== root) return new Response(null, { status: 404 });

  try {
    return new Response(await readFile(file), {
      headers: {
        "Content-Type": logo.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
