import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { access, mkdir, readFile, readdir, rename, rmdir, stat } from "node:fs/promises";
import path from "node:path";
import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { homeVideoStoragePath } from "../src/lib/home-video-storage";
import { cleanUnusedUploads } from "../src/lib/media-cleanup";
import { mediaStoragePath } from "../src/lib/media-storage";

const database = new URL(process.env.DATABASE_URL ?? "");
assert.match(database.pathname, /^\/magie_media_lifecycle_test_[a-z0-9_]+$/);
assert.ok(["localhost", "127.0.0.1"].includes(database.hostname));
assert.ok(mediaStoragePath.startsWith(path.resolve(".local", "media-lifecycle-20261217") + path.sep));
assert.equal(process.env.MAGIE_MEDIA_AUTOCLEANUP, "off");
assert.ok(!process.env.AMPLIFY_BACKEND_BRANCH_ARN);

const payload = await getPayload({ config });
const db = payload.db.drizzle;
const prefix = `lifecycle-${randomUUID()}`;
const photoData = await readFile("public/images/contact-phone-v1.webp");
const photoFile = (name: string) => ({
  data: photoData,
  mimetype: "image/webp",
  name: `${prefix}-${name}.webp`,
  size: photoData.length,
});
const photo = (name: string, keepInLibrary = false) => payload.create({
  collection: "media",
  locale: "es",
  data: { alt: name, keepInLibrary },
  file: photoFile(name),
});
const mediaExists = async (id: number) => (await payload.count({
  collection: "media", where: { id: { equals: id } },
})).totalDocs === 1;
const versions = async (id: number) => (await payload.findVersions({
  collection: "pages", depth: 0, locale: "es", fallbackLocale: false, limit: 40,
  where: { parent: { equals: id } }, sort: "-updatedAt",
})).docs;
const agePhotos = async (...ids: number[]) => db.execute(sql`
  UPDATE media SET unused_since = now() - interval '49 hours', updated_at = now() - interval '49 hours'
  WHERE id IN (${sql.join(ids.map((id) => sql`${id}`), sql`, `)})
`);

try {
  const { docs: [editor] } = await payload.find({
    collection: "users", limit: 1, where: { role: { equals: "admin" }, active: { equals: true } },
  });
  assert.ok(editor, "La copia aislada debe tener un administrador activo para leer los borradores.");
  const shared = await photo("compartida");
  const discarded = await photo("borrador-descartado");
  const editable = await photo("borrador-vigente");
  const reserved = await photo("biblioteca", true);
  const adminAccess = { collection: "media" as const, user: editor, overrideAccess: false };
  const selectedPhoto = { id: { equals: reserved.id } };
  await assert.rejects(payload.update({ ...adminAccess, where: selectedPhoto, data: { alt: "Edición en lote" } }), { status: 403 });
  await assert.rejects(payload.delete({ ...adminAccess, where: selectedPhoto }), { status: 403 });
  await assert.rejects(payload.delete({ ...adminAccess, id: reserved.id }), { status: 403 });
  assert.equal(await mediaExists(reserved.id), true);
  const historical = await photo("archivo-de-version");
  const movie = await readFile("public/videos/video-de-entrada.mp4");
  const video = await payload.create({
    collection: "home-videos",
    data: { keepInLibrary: false },
    file: { data: movie, mimetype: "video/mp4", name: `${prefix}.mp4`, size: movie.length },
  });
  const home = await payload.create({
    collection: "pages",
    locale: "es",
    data: {
      title: "Comparativa que reutiliza la foto",
      slug: `${prefix}-home`,
      pageDesign: "home",
      _status: "published",
      home: [{
        heroVideo: video.id,
        compareItems: [{
          tag: "Prueba", title: "Antes y después", description: "Referencia independiente",
          beforeImage: shared.id, afterImage: shared.id,
        }],
      }],
    },
  });
  const comparisonId = home.home?.[0]?.compareItems?.[0]?.id;
  assert.ok(comparisonId);
  const organizedImage = path.join(mediaStoragePath, "inicio", "comparativas", comparisonId, shared.filename!);
  const organizedVideo = path.join(mediaStoragePath, "inicio", "portada", video.filename!);
  const imageFile = path.join(mediaStoragePath, shared.filename!);
  const videoFile = path.join(homeVideoStoragePath, video.filename!);
  assert.equal((await stat(organizedImage, { bigint: true })).ino, (await stat(imageFile, { bigint: true })).ino);
  assert.equal((await stat(organizedVideo, { bigint: true })).ino, (await stat(videoFile, { bigint: true })).ino);
  const { GET, HEAD } = await import("../src/app/(frontend)/media/inicio/[id]/route");
  const videoURL = `http://127.0.0.1/media/inicio/${home.id}?video=${video.id}&locale=es`;
  const context = { params: Promise.resolve({ id: String(home.id) }) };
  const videoHeaders = await HEAD(new Request(videoURL, { method: "HEAD" }), context);
  assert.equal(videoHeaders.status, 200);
  assert.equal(videoHeaders.headers.get("content-length"), String(movie.length));
  assert.equal(videoHeaders.body, null);
  const segment = await GET(new Request(videoURL, { headers: { range: "bytes=0-31" } }), context);
  assert.equal(segment.status, 206);
  assert.deepEqual(Buffer.from(await segment.arrayBuffer()), movie.subarray(0, 32));
  const page = await payload.create({
    collection: "pages",
    locale: "es",
    data: {
      title: "Publicación 1", slug: prefix, pageDesign: "standard",
      heroImage: shared.id, _status: "published",
    },
  });

  await payload.update({
    collection: "pages", id: page.id, locale: "es", draft: true,
    data: { title: "Primer borrador", heroImage: discarded.id, _status: "draft" },
  });
  await payload.update({
    collection: "pages", id: page.id, locale: "es", draft: true,
    data: { title: "Borrador en curso", heroImage: editable.id, _status: "draft" },
  });
  const publicPage = await payload.findByID({ collection: "pages", id: page.id, locale: "es", depth: 0 });
  assert.equal(publicPage.heroImage, shared.id);
  assert.equal(publicPage.title, "Publicación 1");
  const work = await payload.findByID({
    collection: "pages", id: page.id, locale: "es", depth: 0, draft: true, user: editor, overrideAccess: false,
  });
  assert.equal(work.heroImage, editable.id);
  assert.equal((await versions(page.id)).filter((v) => v.version._status === "draft").length, 1);
  const draftFile = path.join(mediaStoragePath, discarded.filename!);
  await cleanUnusedUploads(payload);
  await access(draftFile); // The grace period starts when the upload is found unused.
  await agePhotos(discarded.id, editable.id, shared.id, reserved.id);
  const job = await payload.jobs.queue({ task: "cleanUnusedUploads", queue: "media-maintenance", input: {} });
  await payload.jobs.run({ queue: "media-maintenance", limit: 1 });
  assert.ok(job.id);
  assert.equal(await mediaExists(discarded.id), false);
  await assert.rejects(access(draftFile), { code: "ENOENT" });
  assert.equal(await mediaExists(editable.id), true);
  assert.equal(await mediaExists(shared.id), true);
  assert.equal(await mediaExists(reserved.id), true);

  const originals = (await readdir(mediaStoragePath)).sort();
  for (let revision = 2; revision <= 7; revision++) {
    await payload.update({
      collection: "pages", id: page.id, locale: "es",
      data: {
        title: `Publicación ${revision}`,
        heroImage: revision === 5 ? historical.id : editable.id,
        _status: "published",
      },
    });
  }
  for (let revision = 1; revision <= 2; revision++) {
    await payload.update({
      collection: "pages", id: page.id, locale: "es", draft: true, user: editor, overrideAccess: false,
      data: { title: `Borrador posterior ${revision}`, _status: "draft" },
    });
  }
  const retained = await versions(page.id);
  assert.deepEqual(retained.map((v) => v.version.title), [
    "Borrador posterior 2", "Publicación 7", "Publicación 6", "Publicación 5", "Publicación 4",
  ]);
  assert.deepEqual((await readdir(mediaStoragePath)).sort(), originals);
  const historicalFile = path.join(mediaStoragePath, historical.filename!);
  await agePhotos(historical.id);
  await cleanUnusedUploads(payload);
  await access(historicalFile);
  const saved = retained.find((v) => v.version.title === "Publicación 5");
  assert.ok(saved);
  const restored = await payload.restoreVersion({
    collection: "pages", id: saved.id, locale: "es", depth: 0, user: editor, overrideAccess: false,
  });
  assert.equal(restored.title, "Publicación 5");
  assert.equal(restored.heroImage, historical.id);
  const publishedAfterRestore = await payload.findByID({ collection: "pages", id: page.id, locale: "es", depth: 0 });
  assert.equal(publishedAfterRestore.heroImage, historical.id);
  assert.equal(publishedAfterRestore.title, "Publicación 5");
  assert.equal((await versions(page.id)).length, 4);
  await access(historicalFile);
  console.log("Historial: cuatro publicaciones, un borrador en curso y restauración con su fotografía.");

  for (let revision = 8; revision <= 11; revision++) {
    await payload.update({
      collection: "pages", id: page.id, locale: "es",
      data: { title: `Publicación ${revision}`, heroImage: editable.id, _status: "published" },
    });
  }
  await cleanUnusedUploads(payload);
  await access(historicalFile);
  await agePhotos(historical.id);
  await cleanUnusedUploads(payload);
  await assert.rejects(access(historicalFile), { code: "ENOENT" });
  assert.equal(await mediaExists(historical.id), false);
  console.log("El archivo de una versión retirada se elimina al terminar el plazo de 48 horas.");

  await assert.rejects(
    payload.delete({ collection: "media", id: shared.id }),
    /Comparativas de Inicio/i,
  );
  await assert.rejects(
    payload.update({ collection: "media", id: shared.id, data: {}, file: photoFile("sustitucion") }),
    /Comparativas de Inicio/i,
  );
  await assert.rejects(
    payload.delete({ collection: "home-videos", id: video.id }),
    /Inicio/i,
  );
  await cleanUnusedUploads(payload);
  await agePhotos(shared.id);
  await cleanUnusedUploads(payload);
  await access(imageFile);
  await access(videoFile);

  await payload.delete({ collection: "pages", id: home.id });
  await cleanUnusedUploads(payload);
  await agePhotos(shared.id);
  await db.execute(sql`
    UPDATE home_videos SET unused_since = now() - interval '49 hours', updated_at = now() - interval '49 hours'
    WHERE id = ${video.id}
  `);
  await cleanUnusedUploads(payload);
  assert.equal(await mediaExists(shared.id), false);
  await assert.rejects(access(imageFile), { code: "ENOENT" });
  await assert.rejects(access(videoFile), { code: "ENOENT" });
  await assert.rejects(access(organizedImage), { code: "ENOENT" });
  await assert.rejects(access(organizedVideo), { code: "ENOENT" });
  assert.equal(await mediaExists(reserved.id), true);
  console.log("Archivos: el comparador y el video enlazado sobreviven; se limpian al quedar sin referencias.");

  const pending = await photo("reintento");
  const pendingFile = path.join(mediaStoragePath, pending.filename!);
  await rename(pendingFile, pendingFile + ".saved");
  await mkdir(pendingFile);
  await agePhotos(pending.id);
  await cleanUnusedUploads(payload);
  assert.equal(await mediaExists(pending.id), false);
  const { rows: failures } = await db.execute(sql`
    SELECT 1 FROM magie_upload_deletions WHERE filename = ${pending.filename} AND last_attempt_at IS NOT NULL
  `);
  assert.equal(failures.length, 1);
  await rmdir(pendingFile);
  await rename(pendingFile + ".saved", pendingFile);
  await cleanUnusedUploads(payload);
  await assert.rejects(access(pendingFile), { code: "ENOENT" });
  console.log("Reintento: un fallo de disco deja la eliminación pendiente y se recupera en la siguiente pasada.");
} finally {
  await payload.destroy();
}
