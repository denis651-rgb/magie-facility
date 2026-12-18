import config from "@payload-config";
import { selectedBrandLogoUrl } from "@/lib/brand-media";
import { getPayload } from "payload";
import AdminPasswordVisibility from "./AdminPasswordVisibility";
import AdminLoginLockCountdown from "./AdminLoginLockCountdown";

export default async function AdminLoginHeading() {
  const payload = await getPayload({ config });
  const { logo, tradeName } = await payload.findGlobal({
    slug: "company-settings",
    depth: 0,
    select: { logo: true, tradeName: true },
    overrideAccess: true,
  });
  const logoSrc = selectedBrandLogoUrl(logo);
  return (
    <>
      <AdminPasswordVisibility />
      <div className="magie-login-crest" data-company-logo={Boolean(logoSrc)}>
        <img src={logoSrc ?? "/images/magie-login-crest.webp"} alt={tradeName || "MAGIE Facility Service C&D"} width={320} height={320} />
      </div>
      <h1 className="magie-login-heading">¡Bienvenido!</h1>
      <AdminLoginLockCountdown />
    </>
  );
}
