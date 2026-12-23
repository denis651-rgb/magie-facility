import SiteIcon from "@/components/ui/SiteIcon";
import {showsCompanyAddress} from '@/lib/google-maps';
import {
  faBluesky, faDiscord, faLinkedin, faPinterestP, faRedditAlien, faSnapchat,
  faTelegram, faThreads, faTiktok, faTwitch, faXTwitter, faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { menuLabel } from "@/lib/menu-routes";
import Link from "next/link";
import type { CompanySetting } from "@/payload-types";
import type { MenuEntry } from "@/lib/menu-routes";
import { publicServiceGroups } from "@/lib/public-services";
import { publicFooterContent } from "@/lib/public-pages";
import FooterServices from "./FooterServices";

const socialBrands = [
  { src: "/icons/facebook.png", domains: ["facebook.com", "fb.com", "fb.me"], names: ["facebook", "fb"] },
  { src: "/icons/instagram.png", domains: ["instagram.com"], names: ["instagram", "ig"] },
  { src: "/icons/whatsapp.svg", domains: ["whatsapp.com", "wa.me"], names: ["whatsapp"] },
  { icon: faLinkedin, color: "#0a66c2", domains: ["linkedin.com", "lnkd.in"], names: ["linkedin"] },
  { icon: faPinterestP, color: "#e60023", domains: ["pinterest.com", "pin.it"], names: ["pinterest"] },
  { icon: faSnapchat, color: "#000", domains: ["snapchat.com"], names: ["snapchat"] },
  { icon: faTelegram, color: "#229ed9", domains: ["telegram.org", "t.me"], names: ["telegram"] },
  { icon: faThreads, color: "#000", domains: ["threads.net", "threads.com"], names: ["threads"] },
  { icon: faTiktok, color: "#000", domains: ["tiktok.com"], names: ["tiktok"] },
  { icon: faXTwitter, color: "#000", domains: ["x.com", "twitter.com", "t.co"], names: ["x", "twitter", "xtwitter", "twitterx"] },
  { icon: faYoutube, color: "#ff0033", domains: ["youtube.com", "youtu.be"], names: ["youtube"] },
  { icon: faBluesky, color: "#0085ff", domains: ["bsky.app", "bsky.social"], names: ["bluesky", "bsky"] },
  { icon: faDiscord, color: "#5865f2", domains: ["discord.com", "discord.gg"], names: ["discord"] },
  { icon: faRedditAlien, color: "#ff4500", domains: ["reddit.com", "redd.it"], names: ["reddit"] },
  { icon: faTwitch, color: "#9146ff", domains: ["twitch.tv"], names: ["twitch"] },
];

function socialBrand(platform: string, hostname: string) {
  const name = platform.toLowerCase().replace(/[^a-z]/g, "");
  return (
    socialBrands.find(({ domains }) =>
      domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
    ) ?? socialBrands.find(({ names }) => names.includes(name))
  );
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
  const [categoryGroups, { legalLinks, text }] = await Promise.all([
    publicServiceGroups(locale),
    publicFooterContent(locale),
  ]);
  const name = company.tradeName || "MAGIE Facility Service C&D";
  const social = (company.socialLinks || []).flatMap((item) => {
    try {
      const url = new URL(item.url);
      if (url.protocol !== "https:" || url.username || url.password) return [];
      return [{ ...item, brand: socialBrand(item.platform, url.hostname) }];
    } catch {
      return [];
    }
  });
  return (
    <footer className="corporate-footer" data-site-reveal="fade">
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
                <a
                  className={item.brand ? "corporate-footer__social-brand" : undefined}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.platform}
                  title={item.platform}
                >
                  {item.brand?.src ? (
                    <img src={item.brand.src} alt="" width={26} height={26} />
                  ) : item.brand?.icon ? (
                    <svg
                      width="24"
                      height="24"
                      viewBox={`0 0 ${item.brand.icon.icon[0]} ${item.brand.icon.icon[1]}`}
                      fill={item.brand.color}
                      aria-hidden="true"
                      focusable="false"
                    >
                      {[item.brand.icon.icon[4]].flat().map((path, index) => <path key={index} d={path} />)}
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
