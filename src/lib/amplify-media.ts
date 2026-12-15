import type { Payload } from "payload";

export const useAmplifyMedia = Boolean(process.env.AMPLIFY_BACKEND_BRANCH_ARN);

export async function readAmplifyImage(payload: Payload, filename: string) {
  const { rows } = await payload.db.pool.query<{ bytes: Buffer }>(
    "SELECT bytes FROM magie_preview.images WHERE filename = $1",
    [filename],
  );
  return rows[0]?.bytes;
}
