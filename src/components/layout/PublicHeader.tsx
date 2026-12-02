"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  mainRoutes as routes,
  menuLabel,
  type LanguagePaths,
  type MenuEntry,
} from "@/lib/menu-routes";

import { isLocale, locales, type Locale } from "@/i18n/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { publicMessages } from "@/i18n/public-messages";

const languageNames: Record<Locale, string> = {
  es: "Español",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
};

function LocaleFlag({ code }: { code: Locale }) {
  const bands: Record<Locale, { vertical?: boolean; colors: [string, string, string] }> = {
    es: { colors: ["#c60b1e", "#ffc400", "#c60b1e"] },
    de: { colors: ["#161616", "#dd0000", "#ffce00"] },
    fr: { vertical: true, colors: ["#0055a4", "#ffffff", "#ef4135"] },
    it: { vertical: true, colors: ["#009246", "#ffffff", "#ce2b37"] },
  };
  const { vertical, colors } = bands[code];
  const clipId = `flag-clip-${code}`;
  return (
    <svg viewBox="0 0 24 18" width="20" height="15" className="language-flag" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect width="24" height="18" rx="3.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {vertical ? (
          <>
            <rect x="0" y="0" width="8" height="18" fill={colors[0]} />
            <rect x="8" y="0" width="8" height="18" fill={colors[1]} />
            <rect x="16" y="0" width="8" height="18" fill={colors[2]} />
          </>
        ) : (
          <>
            <rect x="0" y="0" width="24" height={code === "es" ? 4.5 : 6} fill={colors[0]} />
            <rect
              x="0"
              y={code === "es" ? 4.5 : 6}
              width="24"
              height={code === "es" ? 9 : 6}
              fill={colors[1]}
            />
            <rect
              x="0"
              y={code === "es" ? 13.5 : 12}
              width="24"
              height={code === "es" ? 4.5 : 6}
              fill={colors[2]}
            />
          </>
        )}
      </g>
      <rect x="0.5" y="0.5" width="23" height="17" rx="3" fill="none" stroke="rgba(0,0,0,0.16)" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="language-globe"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.8 12h18.4" />
      <path d="M12 2.5a13.5 13.5 0 0 1 0 19 13.5 13.5 0 0 1 0-19Z" />
    </svg>
  );
}

export default function PublicHeader({
  name,
  logoSrc,
  phone,
  menu,
  languageRoutes,
}: {
  name: string;
  logoSrc: string;
  phone?: string;
  menu: MenuEntry[];
  languageRoutes: LanguagePaths[];
}) {
  const pathname = usePathname();
  const segment = pathname.split("/")[1];
  const locale = isLocale(segment) ? segment : "es";
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  const t = publicMessages[locale];
  const whatsapp = phone ? buildWhatsAppUrl(phone, t.quoteMessage) : undefined;
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!langOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [langOpen]);
  const current = menu.find(
    (route) =>
      pathname === route[locale] ||
      (route[locale] !== undefined &&
        route.es !== "/es" &&
        pathname.startsWith(route[locale] + "/")),
  );
  const alternatives = languageRoutes.find(
    (group) => group[locale] === pathname,
  );
  return (
    <header
      className={
        "public-header" +
        (isHome ? " public-header--home" : "") +
        (scrolled ? " public-header--scrolled" : "")
      }
    >
      <div className="public-header__inner">
        <Link
          href={"/" + locale}
          className="public-brand"
          onClick={() => setOpen(false)}
          aria-label={name + " · " + t.home}
        >
          <img src={logoSrc} alt="" width={66} height={66} />
          <span>
            {/^magie facility service c\s*&\s*d$/i.test(name) ? (
              <>
                <strong>MAGIE</strong>
                <small>FACILITY SERVICE C&amp;D</small>
              </>
            ) : <strong>{name}</strong>}
          </span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="public-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? t.close : t.menu}{" "}
          <span aria-hidden="true">{open ? "×" : "☰"}</span>
        </button>
        <div
          id="public-navigation"
          className={"public-navigation" + (open ? " is-open" : "")}
        >
          <nav aria-label={t.mainNavigation}>
            {menu
              .filter((route) => route[locale])
              .map((route) => {
                const href = route[locale]!;
                return (
                  <Link
                    key={route.key}
                    href={href}
                    aria-current={current === route ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {menuLabel(route, locale)}
                  </Link>
                );
              })}
          </nav>
          <div className="header-actions">
            <div className="language-dropdown" ref={langRef}>
              <button
                type="button"
                className="language-dropdown__trigger"
                aria-label={`${t.language}: ${languageNames[locale]}`}
                aria-expanded={langOpen}
                aria-haspopup="true"
                onClick={() => setLangOpen((prev) => !prev)}
              >
                <GlobeIcon />
                <LocaleFlag code={locale} />
                <span className="language-dropdown__code">{locale.toUpperCase()}</span>
                <svg
                  viewBox="0 0 16 16"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={"language-dropdown__chevron" + (langOpen ? " is-open" : "")}
                  aria-hidden="true"
                >
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
              {langOpen && (
                <div className="language-dropdown__menu" role="menu" aria-label={t.language}>
                  {locales.map((code) => {
                    const href = alternatives?.[code];
                    const isCurrent = locale === code;
                    return href ? (
                      <Link
                        key={code}
                        role="menuitem"
                        href={href}
                        lang={code}
                        hrefLang={code}
                        aria-current={isCurrent ? "true" : undefined}
                        onClick={() => {
                          try {
                            window.sessionStorage.setItem("magie_skip_intro", "1");
                          } catch {}
                          setLangOpen(false);
                          setOpen(false);
                        }}
                      >
                        <LocaleFlag code={code} />
                        <span className="language-dropdown__label">{languageNames[code]}</span>
                        <span className="language-dropdown__badge">{code.toUpperCase()}</span>
                      </Link>
                    ) : (
                      <span
                        key={code}
                        role="menuitem"
                        aria-disabled="true"
                        title={t.unavailableTranslation}
                      >
                        <LocaleFlag code={code} />
                        <span className="language-dropdown__label">{languageNames[code]}</span>
                        <span className="language-dropdown__badge">{code.toUpperCase()}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            <a
              className="header-quote"
              href={whatsapp || routes[4][locale]}
              target={whatsapp ? "_blank" : undefined}
              rel={whatsapp ? "noopener noreferrer" : undefined}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor">
                <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a9.98 9.98 0 0 0 4.95 1.31h.01c5.52 0 10.01-4.49 10.01-10.02C22.06 6.49 17.57 2 12.04 2Zm5.82 14.23c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.28 2.3 1.42.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.7.8 1.99.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
              </svg>
              {t.quote} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
