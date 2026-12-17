import { sql, type MigrateUpArgs } from "@payloadcms/db-postgres";
import { APIError, commitTransaction, createLocalReq, initTransaction, killTransaction, type CollectionBeforeDeleteHook, type CollectionBeforeOperationHook, type Field, type GlobalBeforeChangeHook, type Payload, type PayloadRequest } from "payload";

export type UploadCollection = "media" | "home-videos";
export type DatabaseConnection = MigrateUpArgs["db"];

export const uploadTables = {
  media: "media",
  "home-videos": "home_videos",
} as const;

export const uploadRetentionFields: Field[] = [{
  name: "keepInLibrary",
  label: "Conservar en la biblioteca",
  type: "checkbox",
  defaultValue: true,
  admin: {
    description: "Mantiene este archivo disponible aunque deje de usarse en el sitio.",
    components: { Field: "@/components/admin/KeepInLibraryField" },
  },
}, {
  name: "unusedSince",
  type: "date",
  hidden: true,
  admin: { hidden: true },
  access: { create: () => false, update: () => false },
}];

export async function uploadWriteTransaction(req: PayloadRequest): Promise<DatabaseConnection> {
  const transactionID = await req.transactionID;
  const transaction = transactionID && req.payload.db.sessions?.[transactionID]?.db;
  if (!transaction) throw new Error("La edición multimedia requiere una transacción de PostgreSQL.");
  const db = transaction as DatabaseConnection;
  // Lock before reading or changing references so that cleanup and editors agree on which assets are unused.
  await db.execute(sql`SELECT pg_advisory_xact_lock(127823317, 17)`);
  return db;
}

export async function withUploadWriteTransaction<T>(payload: Payload, operation: (db: DatabaseConnection) => Promise<T>) {
  const req = await createLocalReq({}, payload);
  await initTransaction(req);
  try {
    const result = await operation(await uploadWriteTransaction(req));
    await commitTransaction(req);
    return result;
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}

export const serializeUploadChanges: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (["create", "update", "delete", "restoreVersion"].includes(operation)) await uploadWriteTransaction(req);
  return args;
};

export const serializeGlobalUploadChange: GlobalBeforeChangeHook = async ({ data, req }) => {
  await uploadWriteTransaction(req);
  return data;
};

export async function assertUploadUnused(collection: UploadCollection, id: number | string, req: PayloadRequest) {
  const db = await uploadWriteTransaction(req);
  const { rows } = await db.execute<{ area: string }>(sql`
    SELECT area FROM magie_upload_references
    WHERE collection = ${collection} AND asset_id = ${String(id)} LIMIT 1
  `);
  if (rows[0]) {
    throw new APIError(
      `Este archivo se usa en ${rows[0].area}. Para cambiarlo en una sola ficha, selecciona otro archivo en esa ficha.`,
      409, null, true,
    );
  }
}

export const preventLinkedUploadDeletion: CollectionBeforeDeleteHook = ({ collection, id, req }) =>
  assertUploadUnused(collection.slug as UploadCollection, id, req);

export const protectUsedUpload: CollectionBeforeOperationHook = async (hook) => {
  await serializeUploadChanges(hook);
  const { args, collection, operation, req } = hook;
  if (operation !== "update") return args;

  const edits = req.query?.uploadEdits as { crop?: unknown; widthInPixels?: unknown; heightInPixels?: unknown } | undefined;
  if (req.file || edits?.crop || edits?.widthInPixels || edits?.heightInPixels) {
    if (!("id" in args) || (typeof args.id !== "number" && typeof args.id !== "string")) {
      throw new APIError("Selecciona un solo archivo para sustituirlo.", 400, null, true);
    }
    await assertUploadUnused(collection.slug as UploadCollection, args.id, req);
  }
  return args;
};
