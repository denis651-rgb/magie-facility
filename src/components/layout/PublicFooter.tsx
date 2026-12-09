import SiteIcon from "@/components/ui/SiteIcon";
import {showsCompanyAddress} from '@/lib/google-maps';
import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { menuLabel, type MenuEntry } from "@/lib/menu-routes";

export default async function PublicFooter({ locale, menu }: { locale: Locale; menu: MenuEntry[] }) {
  const payload = await getPayload({ config });
  const company = await payload.findGlobal({
    slug: "company-settings", locale, fallbackLocale: false, overrideAccess: true, depth: 0,
  });
  const t = publicMessages[locale];
  const social = (company.socialLinks || []).filter((item) => {
    try {
      const url = new URL(item.url);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch { return false; }
  });
  return (
    <footer className="mf-footer">
      <div className="mf-container mf-footer__grid">
        <div className="mf-footer__identity">
          <Link href={"/" + locale} className="mf-footer__brand">
            <img src="/images/magie-admin-logo.jpg" width={84} height={84} alt="" />
            <span>MAGIE<small>FACILITY SERVICE C&amp;D</small></span>
          </Link>
          <p>{company.about || t.catalogIntro}</p>
        </div>
        <div>
          <h2>{t.footerCompany}</h2>
          <nav aria-label={t.footerCompany}>
            {menu.filter((item) => item[locale]).map((item) => (
              <Link key={item.key} href={item[locale]!}>{menuLabel(item, locale)}</Link>
            ))}
          </nav>
        </div>
        <div>
          <h2>{t.contact}</h2>
          <address>
            {company.phone && <a href={"tel:" + company.phone.replace(/[^+\d]/g, "")}>{company.phone}</a>}
            {company.email && <a href={"mailto:" + company.email}>{company.email}</a>}
            {showsCompanyAddress(company) && <span>{[company.address, company.postalCode, company.city, company.country].filter(Boolean).join(", ")}</span>}
          </address>
          {social.length > 0 && <div className="mf-footer__social">{social.map((item) => (
            <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">{item.platform} <SiteIcon name="arrow-up-right" /></a>
          ))}</div>}
        </div>
      </div>
      <div className="mf-container mf-footer__bottom">© {new Date().getFullYear()} {company.tradeName || "MAGIE Facility Service C&D"}</div>
    </footer>
  );
}
