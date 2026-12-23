import type { CSSProperties, ReactNode } from "react";
import { publicTypography } from "@/lib/public-typography";
import { pageTypographyFor, pageTypographyVariables } from "@/lib/site-typography";

export default async function PageTypographyScope({ pageId, children }: { pageId?: number; children: ReactNode }) {
  if (!pageId) return children;
  const settings = await publicTypography();
  const values = pageTypographyFor(settings.pageTypography, pageId);
  return <div data-page-typography={pageId} style={values ? pageTypographyVariables(values) as CSSProperties : undefined}>{children}</div>;
}
