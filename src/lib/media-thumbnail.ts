import type { PayloadRequest } from "payload";
import { administratorOnly } from "@/access/roles";
import { servePublicImage } from "./serve-public-image";

export async function mediaThumbnail(req: PayloadRequest) {
  if (!administratorOnly({ req })) return new Response(null, { status: 403 });
  const id = Number(req.routeParams?.id);
  if (!Number.isSafeInteger(id) || id < 1 || !req.url) return new Response(null, { status: 404 });
  const { docs } = await req.payload.find({ collection: "media", where: { id: { equals: id } }, limit: 1, depth: 0, req });
  const url = new URL(req.url);
  url.searchParams.set("width", "320");
  return servePublicImage(req.payload, new Request(url, { headers: req.headers }), docs[0]);
}
