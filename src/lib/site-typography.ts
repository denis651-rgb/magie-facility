export const typographyControls = [
  { name: "scale", label: "Escala general" },
  { name: "headings", label: "Títulos de página y de tarjetas" },
  { name: "subheadings", label: "Subtítulos" },
  { name: "body", label: "Texto general y de tarjetas" },
  { name: "interface", label: "Botones y navegación" },
] as const;

type TypographyControl = (typeof typographyControls)[number]["name"];

export type SiteTypography = Record<TypographyControl, number>;

export const typographyDefault = 100;
export const typographyMin = 85;
export const typographyMax = 125;
export const typographyStyleId = "magie-site-typography";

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
