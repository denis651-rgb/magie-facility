export const brandLogoUrl = "/media/logotipo?width=320";
export const brandFaviconUrl = "/media/favicon";
export const adminBrandLogoUrl = `${brandFaviconUrl}?width=320`;

type BrandLogo = {
  id: number;
  focalX?: number | null;
  focalY?: number | null;
  loginFocalX?: number | null;
  loginFocalY?: number | null;
  loginZoom?: number | null;
};

export function loginLogoFraming(logo: BrandLogo | null | undefined) {
  return {
    x: logo?.loginFocalX ?? logo?.focalX ?? 50,
    y: logo?.loginFocalY ?? logo?.focalY ?? 50,
    zoom: logo?.loginZoom ?? 100,
  };
}

// Include the crop in the URL so browsers refresh their favicon cache after an edit.
export function framedBrandUrl(logo: number | BrandLogo | null | undefined, width = 64) {
  const id = typeof logo === "object" ? logo?.id : logo;
  const url = new URLSearchParams({ width: String(width) });
  if (id) url.set("logo", String(id));
  if (logo && typeof logo === "object") {
    const { x, y, zoom } = loginLogoFraming(logo);
    url.set("framing", `${x}-${y}-${zoom}`);
  }
  return `${brandFaviconUrl}?${url.toString()}`;
}

export function selectedBrandLogoUrl(logo: number | { id: number } | null | undefined) {
  const id = typeof logo === "object" ? logo?.id : logo;
  return id ? `${brandLogoUrl}&logo=${id}` : undefined;
}
