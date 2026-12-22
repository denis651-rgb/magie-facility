import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import { isActiveAdmin } from "@/access/roles";
import { isLocale, locales, localeLabels } from "@/i18n/config";
import PublishedPage from "@/components/layout/PublishedPage";
import { ContactPreview } from "@/components/contact/ContactPage";
import type { VersionPreviewPage } from "@/lib/page-preview-media";
import styles from "./version-preview.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vista previa de versión · MAGIE", robots: { index: false, follow: false } };

export default async function VersionPreview({ params }: { params: Promise<{ locale: string; id: string; version: string }> }) {
  const { locale, id, version } = await params;
  if (!isLocale(locale) || !/^[1-9]\d*$/.test(id) || !/^[1-9]\d*$/.test(version) || !Number.isSafeInteger(Number(id)) || !Number.isSafeInteger(Number(version))) notFound();
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!isActiveAdmin(user)) notFound();
  const snapshot = await payload.findVersionByID({ collection: "pages", id: version, locale, fallbackLocale: false, depth: 1, user, overrideAccess: false, disableErrors: true });
  if (!snapshot || String(snapshot.parent) !== id) notFound();
  const page: VersionPreviewPage = { ...snapshot.version, id: Number(id), versionPreview: true };
  return <>
    <aside className={styles.bar} aria-label="Vista previa de la versión">
      <div><strong>Vista previa de versión</strong><span>{page.title} · {new Date(snapshot.updatedAt).toLocaleString("es")}</span><small>Los datos compartidos del sitio muestran su estado actual.</small></div>
      <nav aria-label="Idioma de la versión">{locales.map(code => <a key={code} href={`/${code}/version-preview/${id}/${version}`} aria-current={code === locale ? "page" : undefined}>{localeLabels[code]}</a>)}</nav>
      <a className={styles.back} href={`/admin/collections/pages/${id}/versions/${version}?locale=${locale}`}>Volver al historial</a>
    </aside>
    {page.pageDesign === "contact" ? <ContactPreview page={page} locale={locale} readOnly /> : <PublishedPage page={page} locale={locale} />}
  </>;
}
