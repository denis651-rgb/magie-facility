export const typographyControls = [
  { name: "scale", label: "Escala general" },
  { name: "headings", label: "Títulos de página y de tarjetas" },
  { name: "subheadings", label: "Subtítulos" },
  { name: "body", label: "Texto general y de tarjetas" },
  { name: "interface", label: "Botones y navegación" },
] as const;

type TypographyControl = (typeof typographyControls)[number]["name"];

export type SiteTypography = Record<TypographyControl, number>;
export const pageTypographyControls = [
  { name: "headings", label: "Títulos principales" },
  { name: "subheadings", label: "Subtítulos" },
  { name: "body", label: "Textos y descripciones" },
] as const;
export type PageTypography = Pick<SiteTypography, (typeof pageTypographyControls)[number]["name"]>;

export const typographyDefault = 100;
export const typographyMin = 85;
export const typographyMax = 125;
export const typographyStyleId = "magie-site-typography";
export const pageTypographySelector = "[data-page-typography]";

export function normalizeSiteTypography(input: unknown): SiteTypography {
  const values = input as Partial<SiteTypography> | null | undefined;
  return Object.fromEntries(typographyControls.map(({ name }) => {
    const value = values?.[name];
    return [name, typeof value === "number" && Number.isFinite(value)
      ? Math.min(typographyMax, Math.max(typographyMin, Math.round(value)))
      : typographyDefault];
  })) as SiteTypography;
}

export function typographyStyle(values: SiteTypography): string {
  return `:root{${typographyControls.map(({ name }) =>
    `--magie-type-${name}:${values[name] / 100};`
  ).join("")}}`;
}

export function normalizePageTypography(input: unknown): PageTypography | undefined {
  if (!input || typeof input !== "object" || !pageTypographyControls.every(({ name }) => {
    const value = (input as Partial<PageTypography>)[name];
    return typeof value === "number" && Number.isFinite(value) && value >= typographyMin && value <= typographyMax;
  })) return;
  return Object.fromEntries(pageTypographyControls.map(({ name }) => [name, Math.round((input as PageTypography)[name])])) as PageTypography;
}

export function pageTypographyFor(input: unknown, id: number): PageTypography | undefined {
  if (!input || typeof input !== "object" || !Object.hasOwn(input, String(id))) return;
  return normalizePageTypography((input as Record<string, unknown>)[String(id)]);
}

export function pageTypographyVariables(values: PageTypography): Record<string, number> {
  return Object.fromEntries(pageTypographyControls.map(({ name }) => [`--magie-type-${name}`, values[name] / 100]));
}

export function pageTypographyStyle(values: PageTypography): string {
  return `${pageTypographySelector}{${Object.entries(pageTypographyVariables(values)).map(([name, value]) => `${name}:${value}!important;`).join("")}}`;
}
