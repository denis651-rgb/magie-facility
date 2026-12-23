import SiteIcon, { type SiteIconName } from "@/components/ui/SiteIcon";
import SocialBrandIcon, { socialBrand } from "@/components/ui/SocialBrandIcon";

const icons: Partial<Record<string, SiteIconName>> = {
  phone: "phone",
  email: "mail",
};

export default function ContactIcon({ name, url }: { name: string; url?: string }) {
  const key = name.toLowerCase().replace(/[^a-z]/g, "");
  let hostname = "";
  try { if (url) hostname = new URL(url).hostname; } catch { /* Fall back to the configured platform name. */ }
  const brand = socialBrand(name, hostname);
  if (brand) return <SocialBrandIcon brand={brand} />;
  return <SiteIcon name={icons[key] ?? "link"} />;
}
