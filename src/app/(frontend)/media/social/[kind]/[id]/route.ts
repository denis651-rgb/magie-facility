import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { getPayload } from "payload";
import config from "@payload-config";
import { isLocale } from "@/i18n/config";
import { isActiveAdmin } from "@/access/roles";
import { readPublicImage } from "@/lib/serve-public-image";
import { cleanShareText, shareCopy, type ShareDesign } from "@/lib/share-copy";

export const dynamic = "force-dynamic";
const designs = new Set<ShareDesign>(["home", "about", "services", "projects", "contact", "why-choose-us", "standard", "service"]);
const width = 1200, height = 630;
const xml = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[char]!));

function titleLines(title: string) {
  const lines: string[] = [];
  let line = "";
  for (const word of title.split(" ")) {
    if (line && (line + " " + word).length > 20) { lines.push(line); line = ""; }
    line += (line ? " " : "") + word;
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

async function designPhoto(design: ShareDesign) {
  const filename = design === "projects" ? "magie-interior.webp" : design === "contact" ? "contact-phone-v1.webp" : "magie-team.webp";
  const candidates = [filename, "magie-interior.webp"];
  for (const candidate of candidates) {
    for (const directory of [".magie-public", "public"]) {
      const file = await readFile(path.resolve(directory, "images", candidate)).catch(() => undefined);
      if (file) return file;
    }
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id: rawId } = await params;
  const id = Number(rawId);
  const query = new URL(request.url).searchParams;
  const requestedLocale = query.get("locale") || "es";
  if (!isLocale(requestedLocale) || !["page", "service", "default"].includes(kind) || !Number.isSafeInteger(id) || id < 0) return new Response(null, { status: 404 });
  const locale = requestedLocale;
  const preview = query.get("preview") === "1";
  const payload = await getPayload({ config });
  if (preview && !isActiveAdmin((await payload.auth({ headers: request.headers })).user)) return new Response(null, { status: 403 });
  const requestedDesign = query.get("design") as ShareDesign;
  let design: ShareDesign = designs.has(requestedDesign) ? requestedDesign : "standard";
  let title = "";
  let mediaId: number | undefined;
  if (preview) {
    title = cleanShareText(query.get("title"), 60);
    const selected = Number(query.get("media"));
    if (Number.isSafeInteger(selected) && selected > 0) mediaId = selected;
  } else if (kind !== "default") {
    if (!id) return new Response(null, { status: 404 });
    const where = { id: { equals: id }, _status: { equals: "published" } };
    const scope = { locale, fallbackLocale: false, draft: false, depth: 0, overrideAccess: true, limit: 1, where } as const;
    if (kind === "service") {
      const { docs: [service] } = await payload.find({ collection: "services", ...scope });
      if (!service?.title) return new Response(null, { status: 404 });
      design = "service";
      title = shareCopy(locale, design, service).title;
      mediaId = typeof service.coverImage === "object" ? service.coverImage?.id : service.coverImage ?? undefined;
    } else {
      const { docs: [page] } = await payload.find({ collection: "pages", ...scope });
      if (!page?.title) return new Response(null, { status: 404 });
      design = page.pageDesign || "standard";
      title = shareCopy(locale, design, page).title;
      mediaId = typeof page.heroImage === "object" ? page.heroImage?.id : page.heroImage ?? undefined;
    }
  }
  if (!title) title = shareCopy(locale, design).title;

  const company = await payload.findGlobal({ slug: "company-settings", depth: 0, overrideAccess: true });
  const logoId = typeof company.logo === "object" ? company.logo?.id : company.logo;
  async function mediaBytes(mediaId: number | null | undefined) {
    if (!mediaId) return;
    const media = await payload.findByID({ collection: "media", id: mediaId, depth: 0, overrideAccess: true, disableErrors: true });
    return readPublicImage(payload, media).catch(() => undefined);
  }
  const [photo, logo] = await Promise.all([mediaBytes(mediaId), mediaBytes(logoId)]);
  const background = photo || await designPhoto(design);
  const brand = cleanShareText(company.tradeName, 48) || "MAGIE FACILITY SERVICE C&D";
  const lines = titleLines(title);
  const headline = lines.map((line, index) => `<tspan x="54" y="${245 + index * 61}">${xml(line)}</tspan>`).join("");
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="530" height="630" fill="#103f43"/><rect x="0" y="0" width="10" height="630" fill="#a8d84c"/><text x="54" y="175" font-family="sans-serif" font-size="18" fill="#e0efdf" font-weight="600">${xml(brand)}</text><text font-family="sans-serif" font-size="40" font-weight="bold" fill="#ffffff">${headline}</text><rect x="54" y="564" width="84" height="5" rx="2" fill="#a8d84c"/></svg>`);
  const layers: OverlayOptions[] = [];
  if (background) {
    const picture = await sharp(background, { limitInputPixels: 64_000_000 }).autoOrient().resize(670, height, { fit: "cover", position: "centre" }).jpeg({ quality: 85 }).toBuffer().catch(() => undefined);
    if (picture) layers.push({ input: picture, left: 530, top: 0 });
  }
  layers.push({ input: overlay });
  if (logo) {
    const mark = await sharp(logo, { limitInputPixels: 64_000_000 }).autoOrient().resize(100, 100, { fit: "contain", background: "#ffffff" }).png().toBuffer().catch(() => undefined);
    if (mark) layers.push({ input: mark, left: 54, top: 40 });
  }
  const canvas = await sharp({ create: { width, height, channels: 3, background: "#164e50" } }).composite(layers).png().toBuffer();
  let output = await sharp(canvas).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  for (const quality of [70, 55, 40]) {
    if (output.length < 300_000) break;
    output = await sharp(canvas).jpeg({ quality, mozjpeg: true }).toBuffer();
  }
  const etag = '"' + createHash("sha256").update(output).digest("hex") + '"';
  const headers = { "Content-Type": "image/jpeg", "Cache-Control": preview ? "private, no-store" : "public, max-age=300", "X-Content-Type-Options": "nosniff", ETag: etag };
  if (!preview && request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(new Uint8Array(output), { headers });
}
