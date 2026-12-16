"use client";

import SiteIcon from "@/components/ui/SiteIcon";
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
import { rememberLanguageScroll, restoreLanguageScroll } from "@/lib/language-scroll";
import { publicMessages } from "@/i18n/public-messages";
import type { PublicServiceGroup } from "@/lib/public-services";
import HeaderServices from "./HeaderServices";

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

export default function PublicHeader({
  name,
  logoSrc,
  phone,
  menu,
  languageRoutes,
  serviceGroups,
}: {
  name: string;
  logoSrc: string;
  phone?: string;
  menu: MenuEntry[];
  languageRoutes: LanguagePaths[];
  serviceGroups: PublicServiceGroup[];
}) {
  const pathname = usePathname();
  const segment = pathname.split("/")[1];
  const locale = isLocale(segment) ? segment : "es";
  const t = publicMessages[locale];
  const whatsapp = phone ? buildWhatsAppUrl(phone, t.quoteMessage) : undefined;
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => restoreLanguageScroll(pathname), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open && !langOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (langOpen && !langRef.current?.contains(target)) {
        setLangOpen(false);
      }
      if (open && !navigationRef.current?.contains(target) && !toggleRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (langOpen) {
        setLangOpen(false);
      } else if (open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, langOpen]);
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
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-label={open ? t.close : t.menu}
          aria-expanded={open}
          aria-controls="public-navigation"
          onClick={() => setOpen(!open)}
        >
          <SiteIcon name={open ? "close" : "menu"} />
        </button>
        <div
          ref={navigationRef}
          id="public-navigation"
          className={"public-navigation" + (open ? " is-open" : "")}
        >
          <nav aria-label={t.mainNavigation}>
            {menu
              .filter((route) => route[locale])
              .map((route) => {
                const href = route[locale]!;
                if (route.section === "services" && serviceGroups.length) {
                  return (
                    <HeaderServices
                      key={`${route.key}:${pathname}:${open}`}
                      categories={serviceGroups}
                      label={menuLabel(route, locale)}
                      allLabel={t.allServices}
                      href={href}
                      current={current === route}
                      onNavigate={() => setOpen(false)}
                    />
                  );
                }
                return (
                  <Link
                    key={route.key}
                    href={href}
                    prefetch={current !== route}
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
                <SiteIcon name="globe" />
                <LocaleFlag code={locale} />
                <span className="language-dropdown__code">{locale.toUpperCase()}</span>
                <span className={"language-dropdown__chevron" + (langOpen ? " is-open" : "")}>
                  <SiteIcon name="chevron-down" />
                </span>
              </button>
              {langOpen && (
                <div className="language-dropdown__menu" role="menu" aria-label={t.language}>
                  {locales.map((code) => {
                    const href = alternatives?.[code];
                    const isCurrent = locale === code;
                    return href ? (
                      <a
                        key={code}
                        role="menuitem"
                        href={href}
                        lang={code}
                        hrefLang={code}
                        aria-current={isCurrent ? "true" : undefined}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                          event.preventDefault();
                          if (isCurrent) {
                            setLangOpen(false);
                            setOpen(false);
                            return;
                          }
                          window.location.assign(rememberLanguageScroll(href));
                        }}
                      >
                        <LocaleFlag code={code} />
                        <span className="language-dropdown__label">{languageNames[code]}</span>
                        <span className="language-dropdown__badge">{code.toUpperCase()}</span>
                      </a>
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
              {t.quote} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
