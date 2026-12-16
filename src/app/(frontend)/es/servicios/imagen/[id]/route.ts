import { getPayload } from "payload";
import config from "@payload-config";
import { servePublicImage } from "@/lib/serve-public-image";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);
  const mediaID = Number(new URL(request.url).searchParams.get("media"));
  if (
    !Number.isSafeInteger(id) ||
    !Number.isSafeInteger(mediaID) ||
    id < 1 ||
    mediaID < 1
  )
    return new Response(null, { status: 404 });
  const payload = await getPayload({ config });
  const services = await payload.find({
    collection: "services",
    overrideAccess: true,
    draft: false,
    depth: 0,
    limit: 1,
    where: {
      and: [{ id: { equals: id } }, { _status: { equals: "published" } }],
    },
  });
  const service = services.docs[0];
  if (
    !service ||
    ![service.coverImage, ...(service.gallery || [])].includes(mediaID)
  )
    return new Response(null, { status: 404 });
  const files = await payload.find({
    collection: "media",
    overrideAccess: true,
    depth: 0,
    limit: 1,
    where: { id: { equals: mediaID } },
  });
  return servePublicImage(payload, request, files.docs[0]);
}
