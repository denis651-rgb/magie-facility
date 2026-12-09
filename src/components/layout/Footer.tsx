import SiteIcon from "@/components/ui/SiteIcon";
import {showsCompanyAddress} from '@/lib/google-maps';
import {
  faFacebookF, faInstagram, faLinkedinIn, faPinterestP, faSnapchat,
  faTelegram, faThreads, faTiktok, faWhatsapp, faXTwitter, faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { menuLabel, servicePath } from "@/lib/menu-routes";
import Link from "next/link";
import type { CompanySetting } from "@/payload-types";
import type { MenuEntry } from "@/lib/menu-routes";
import { publicFooterServices, publicServiceCategories } from "@/lib/public-services";
import { publicFooterContent } from "@/lib/public-pages";
import FooterServices from "./FooterServices";

const socialBrands = [
  { icon: faFacebookF, domains: ["facebook.com", "fb.com", "fb.me"], names: ["facebook", "fb"] },
  { icon: faInstagram, domains: ["instagram.com"], names: ["instagram", "ig"] },
  { icon: faLinkedinIn, domains: ["linkedin.com", "lnkd.in"], names: ["linkedin"] },
  { icon: faPinterestP, domains: ["pinterest.com", "pin.it"], names: ["pinterest"] },
  { icon: faSnapchat, domains: ["snapchat.com"], names: ["snapchat"] },
  { icon: faTelegram, domains: ["telegram.org", "t.me"], names: ["telegram"] },
  { icon: faThreads, domains: ["threads.net", "threads.com"], names: ["threads"] },
  { icon: faTiktok, domains: ["tiktok.com"], names: ["tiktok"] },
  { icon: faWhatsapp, domains: ["whatsapp.com", "wa.me"], names: ["whatsapp"] },
  { icon: faXTwitter, domains: ["x.com", "twitter.com", "t.co"], names: ["x", "twitter", "xtwitter", "twitterx"] },
  { icon: faYoutube, domains: ["youtube.com", "youtu.be"], names: ["youtube"] },
];

function socialBrand(platform: string, hostname: string) {
  const name = platform.toLowerCase().replace(/[^a-z]/g, "");
  return (
    socialBrands.find(({ domains }) =>
      domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
    ) ?? socialBrands.find(({ names }) => names.includes(name))
  )?.icon;
}

type Props = {
  locale: Locale;
  company: CompanySetting;
  logoSrc: string;
  menu: MenuEntry[];
  quoteHref: string;
};

export async function Footer({
  locale,
  company,
  logoSrc,
  menu,
  quoteHref,
}: Props) {
  const t = publicMessages[locale];
  const [categories, services, { legalLinks, text }] = await Promise.all([
    publicServiceCategories(locale),
    publicFooterServices(locale),
    publicFooterContent(locale),
  ]);
  const categoryGroups = categories.map((category) => ({
    id: category.id,
    name: category.name!,
    services: services
      .filter(
        (service) =>
          service._status === "published" &&
          service.title &&
          service.slug &&
          (typeof service.category === "object"
            ? service.category?.id
            : service.category) === category.id,
      )
      .map((service) => ({
        id: service.id,
        title: service.title!,
        href: servicePath(locale, service.slug!),
      })),
  }));
  const name = company.tradeName || "MAGIE Facility Service C&D";
  const social = (company.socialLinks || []).flatMap((item) => {
    try {
      const url = new URL(item.url);
      if (url.protocol !== "https:" || url.username || url.password) return [];
      return [{ ...item, icon: socialBrand(item.platform, url.hostname) }];
    } catch {
      return [];
    }
  });
  return (
    <footer className="corporate-footer">
      <div className="about-container corporate-footer__intro">
        <section className="corporate-footer__company">
          <Link href={"/" + locale} aria-label={name}>
            <img
              src={logoSrc}
              alt={name}
              width={88}
              height={88}
            />
          </Link>
          <p>{company.about || name}</p>
        </section>
      </div>
      <div className="about-container corporate-footer__grid">
        <section>
          <h2>{t.footerCompany}</h2>
          <ul>
            {menu
              .filter((item) => item[locale])
              .map((item) => (
                <li key={item.key}>
                  <Link href={item[locale]!}>{menuLabel(item, locale)}</Link>
                </li>
              ))}
          </ul>
        </section>
        <section>
          <h2>{t.services}</h2>
          <FooterServices categories={categoryGroups} />
        </section>
        <section>
          <h2>{t.contact}</h2>
          <address>
            {company.email && (
              <a href={"mailto:" + company.email}>{company.email}</a>
            )}
            {company.phone && (
              <a href={"tel:" + company.phone.replace(/[^+\d]/g, "")}>
                {company.phone}
              </a>
            )}
            {showsCompanyAddress(company) && company.address && (
              <span>
                {[company.address, company.postalCode, company.city]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            )}
          </address>
          <a className="corporate-footer__quote" href={quoteHref}>
            {t.quoteShort} <SiteIcon name="arrow-up-right" />
          </a>
        </section>
        <section>
          <h2>{t.socialNetworks}</h2>
          <ul className="corporate-footer__social">
            {social.map((item) => (
              <li key={item.id ?? item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.platform} title={item.platform}>
                  {item.icon ? (
                    <svg
                      width="24"
                      height="24"
                      viewBox={`0 0 ${item.icon.icon[0]} ${item.icon.icon[1]}`}
                      fill="currentColor"
                      aria-hidden="true"
                      focusable="false"
                      data-social-icon={item.icon.iconName}
                    >
                      {[item.icon.icon[4]].flat().map((path, index) => <path key={index} d={path} />)}
                    </svg>
                  ) : <SiteIcon name="link" />}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="about-container corporate-footer__bottom">
        <p>{/©|copyright/i.test(text) ? text : `© ${new Date().getFullYear()} ${name}`}</p>
        {!!text && !/©|copyright/i.test(text) && <p>{text}</p>}
        {!!legalLinks.length && (
          <nav aria-label={t.legal}>
            {legalLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.title}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </footer>
  );
}
