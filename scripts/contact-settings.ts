import { readFile, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { locales } from "../src/i18n/config";
import { asObject } from "./portable-content";
import {mapAddressReviewKey} from '../src/lib/google-maps';

const file = "page-structures/contact-settings.json";
const companyFields = [
  "tradeName",
  "legalName",
  "phone",
  "whatsapp",
  "email",
  "address",
  "postalCode",
  "city",
  "country",
  "googleMapsUrl",
  "googleMapsAddressMode",
] as const;
const siteFields = [
  "whatsappGreeting",
  "whatsappWelcome",
  "whatsappDefaultMessage",
  "seoDefaultTitle",
  "seoDefaultDescription",
] as const;
const pick = (input: unknown, keys: readonly string[]) => {
  const source = asObject(input);
  return Object.fromEntries(
    keys
      .filter((key) => typeof source[key] === "string" || source[key] === null)
      .map((key) => [key, source[key]]),
  );
};
const cleanSocial = (input: unknown) =>
  Array.isArray(input)
    ? input.map((value) => {
        const item = pick(value, ["platform", "handle", "url"]);
        if (typeof item.platform !== "string" || typeof item.url !== "string")
          throw new Error("Perfil social incompleto");
        const url = new URL(item.url);
        if (
          !["https:", "http:"].includes(url.protocol) ||
          url.username ||
          url.password
        )
          throw new Error("URL social no válida");
        return item as { platform: string; url: string; handle?: string };
      })
    : [];
const empty = (value: unknown) =>
  value == null || value === "" || (Array.isArray(value) && value.length === 0);
const [action, ...flags] = process.argv.slice(2);
const replace = flags.includes("--replace");
if (
  !["export", "import"].includes(action) ||
  flags.some((flag) => flag !== "--replace")
)
  throw new Error("Usa contact:export o contact:import [--replace]");
const payload = await getPayload({ config });
try {
  if (action === "export") {
    const company = await payload.findGlobal({
      slug: "company-settings",
      locale: "all",
      fallbackLocale: false,
      depth: 0,
    });
    const site = await payload.findGlobal({
      slug: "site-settings",
      locale: "all",
      fallbackLocale: false,
      depth: 0,
    });
    const nav = await payload.findGlobal({
      slug: "navigation",
      locale: "all",
      fallbackLocale: false,
      depth: 0,
    });
    const translations = Object.fromEntries(
      locales.map((locale) => [
        locale,
        {
          company: pick({ about: asObject(company.about)[locale] }, ["about"]),
          site: pick(
            Object.fromEntries(
              siteFields.map((key) => [key, asObject(site[key])[locale]]),
            ),
            siteFields,
          ),
          footer: pick({ footerText: asObject(nav.footerText)[locale] }, [
            "footerText",
          ]),
        },
      ]),
    );
    await writeFile(
      file,
      JSON.stringify(
        {
          version: 1,
          company: {
            ...pick(company, companyFields),
            socialLinks: cleanSocial(company.socialLinks),
          },
          translations,
        },
        null,
        2,
      ) + "\n",
    );
    console.log(
      `Exportado ${file}: solo datos públicos y textos; sin archivos, IDs ni credenciales.`,
    );
  } else {
    const input = asObject(JSON.parse(await readFile(file, "utf8")));
    if (input.version !== 1)
      throw new Error("Versión de archivo no compatible");
    const shared = pick(input.company, companyFields);
    const sourceSocial = cleanSocial(asObject(input.company).socialLinks);
    let changes = 0,
      kept = 0;
    for (const locale of locales) {
      const localized = asObject(asObject(input.translations)[locale]);
      const company = await payload.findGlobal({
        slug: "company-settings",
        locale,
        fallbackLocale: false,
        depth: 0,
      });
      const site = await payload.findGlobal({
        slug: "site-settings",
        locale,
        fallbackLocale: false,
        depth: 0,
      });
      const nav = await payload.findGlobal({
        slug: "navigation",
        locale,
        fallbackLocale: false,
        depth: 0,
      });
      const updates = (incoming: Record<string, unknown>, current: unknown) =>
        Object.fromEntries(
          Object.entries(incoming).filter(([key, value]) => {
            const old = asObject(current)[key];
            if (isDeepStrictEqual(old, value) || empty(value)) return false;
            if (replace || empty(old)) {
              changes++;
              return true;
            }
            kept++;
            return false;
          }),
        );
      const companyUpdate = updates(
        {
          ...pick(localized.company, ["about"]),
          ...(locale === "es" ? shared : {}),
        },
        company,
      );
      // An imported location and its reviewed display choice are one package.
      if (typeof companyUpdate.googleMapsUrl === 'string') {
        const differentLocalAddress = ['address','postalCode','city','country'].some(key => typeof shared[key] === 'string' && !empty(asObject(company)[key]) && asObject(company)[key] !== shared[key]);
        const mode = shared.googleMapsAddressMode === 'map-only' || (!replace && differentLocalAddress) || (!shared.address && !shared.city) ? 'map-only' : 'address';
        companyUpdate.googleMapsAddressMode = mode;
        companyUpdate.googleMapsAddressReviewedFor = mapAddressReviewKey(mode, companyUpdate.googleMapsUrl);
      } else if (companyUpdate.googleMapsAddressMode === 'address') {
        companyUpdate.googleMapsAddressReviewedFor = mapAddressReviewKey('address', company.googleMapsUrl || '');
      }
      if (
        locale === "es" &&
        sourceSocial.length &&
        !isDeepStrictEqual(sourceSocial, cleanSocial(company.socialLinks))
      ) {
        if (replace || !company.socialLinks?.length) {
          Object.assign(companyUpdate, { socialLinks: sourceSocial });
          changes++;
        } else kept++;
      }
      if (Object.keys(companyUpdate).length)
        await payload.updateGlobal({
          slug: "company-settings",
          locale,
          data: {
            tradeName:
              company.tradeName ||
              String(shared.tradeName || "MAGIE Facility Service C&D"),
            ...companyUpdate,
          },
        });
      const siteUpdate = updates(pick(localized.site, siteFields), site);
      if (Object.keys(siteUpdate).length)
        await payload.updateGlobal({
          slug: "site-settings",
          locale,
          data: siteUpdate,
        });
      const footerUpdate = updates(pick(localized.footer, ["footerText"]), nav);
      if (Object.keys(footerUpdate).length)
        await payload.updateGlobal({
          slug: "navigation",
          locale,
          data: footerUpdate,
        });
    }
    console.log(
      `Datos públicos: ${changes} campos actualizados; ${kept} valores locales conservados. ${replace ? "Modo reemplazo solicitado." : "Usa --replace solo para sustituir valores locales distintos."}`,
    );
  }
} finally {
  await payload.destroy();
}
