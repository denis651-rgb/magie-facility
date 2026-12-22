import "server-only";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";

export const publicTypography = cache(async () => {
  const payload = await getPayload({ config });
  return payload.findGlobal({
    slug: "site-settings", depth: 0, overrideAccess: true,
    select: { typography: true, pageTypography: true },
  });
});
