export const brandLogoUrl = "/media/logotipo?width=320";
export const brandFaviconUrl = "/media/favicon";

export function selectedBrandLogoUrl(logo: number | { id: number } | null | undefined) {
  const id = typeof logo === "object" ? logo?.id : logo;
  return id ? `${brandLogoUrl}&logo=${id}` : undefined;
}
