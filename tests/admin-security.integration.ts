import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { getPayload } from "payload";
import config from "../src/payload.config";

const database = new URL(process.env.DATABASE_URL ?? "");
assert.match(database.pathname, /^\/magie_media_lifecycle_test_[a-z0-9_]+$/);
assert.ok(["localhost", "127.0.0.1"].includes(database.hostname));
assert.equal(process.env.MAGIE_MEDIA_AUTOCLEANUP, "off");
assert.ok(!process.env.AMPLIFY_BACKEND_BRANCH_ARN);

const payload = await getPayload({ config });
try {
  const existing = await payload.find({
    collection: "users",
    where: { role: { equals: "admin" }, active: { equals: true } },
    limit: 1,
  });
  assert.equal(existing.totalDocs, 1, "La copia debe empezar con un solo administrador activo.");
  const administrator = existing.docs[0];
  const email = `seguridad-${randomUUID()}@example.test`;
  const validPassword = `Aa1!${randomBytes(4).toString("hex")}`;
  const changedPassword = `Aa1!${randomBytes(2).toString("hex")}`;
  const invalidPasswords = ['Aa1!abc', 'Aa1!abcdefghx', 'aa1!abcd', 'AA1!ABCD', 'Aa!!abcd', 'Aa12abcd'];
  const user = { collection: "users" as const, user: administrator, overrideAccess: false };
  const data = { email, name: "Administrador de prueba", role: "admin" as const, active: false };

  for (const password of invalidPasswords) {
    await assert.rejects(payload.create({ ...user, data: { ...data, password } }), { status: 400 });
  }
  const inactive = await payload.create({ ...user, data: { ...data, password: validPassword } });
  for (const password of invalidPasswords) {
    await assert.rejects(payload.update({ ...user, id: inactive.id, data: { password } }), { status: 400 });
  }

  await assert.rejects(payload.delete({ ...user, id: administrator.id }), { status: 409 });
  for (const active of [false, null, "false" as unknown as boolean]) {
    await assert.rejects(payload.update({ ...user, id: administrator.id, data: { active } }), { status: 409 });
  }
  await assert.rejects(payload.update({
    ...user, where: { role: { equals: "admin" } }, data: { active: false },
  }), { status: 409 });
  await payload.update({ ...user, id: inactive.id, data: { active: true, password: validPassword } });
  await payload.update({ ...user, id: administrator.id, data: { active: false } });

  const auth = await payload.login({ collection: "users", data: { email, password: validPassword } });
  assert.ok(auth.token);
  const origin = payload.config.serverURL;
  assert.ok(origin);
  assert.ok(payload.config.csrf.includes(origin));
  const session = `${payload.config.cookiePrefix}-token=${auth.token}`;
  const authenticate = (requestOrigin: string) => payload.auth({
    headers: new Headers({ cookie: session, origin: requestOrigin }),
  });
  assert.equal((await authenticate(origin)).user?.id, inactive.id);
  assert.equal((await authenticate("https://otro-dominio.example.test")).user, null);

  const resetToken = await payload.forgotPassword({
    collection: "users", data: { email }, disableEmail: true,
  });
  assert.ok(resetToken);
  for (const password of invalidPasswords) {
    await assert.rejects(payload.resetPassword({
      collection: "users", overrideAccess: false, data: { token: resetToken, password },
    }), { status: 400 });
  }
  await payload.resetPassword({
    collection: "users", overrideAccess: false, data: { token: resetToken, password: changedPassword },
  });
  const recovered = await payload.login({ collection: "users", data: { email, password: changedPassword } });
  assert.equal(recovered.user?.id, inactive.id);

  console.log("Administración: contraseñas seguras en alta, edición y recuperación; origen autenticado y último administrador verificados.");
} finally {
  await payload.destroy();
}
