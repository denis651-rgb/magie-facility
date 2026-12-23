import { pageShareMetadata } from "@/lib/share-metadata";
import { isLocale } from "@/i18n/config";
import PublishedPage from "@/components/layout/PublishedPage";
import { notFound } from "next/navigation";
import { publicPage } from "@/lib/public-pages";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const page = await publicPage(slug, locale);
  return page ? pageShareMetadata(page, locale) : {};
}

export default async function ContentPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = await publicPage(slug, locale);
  if (!page) notFound();
  return <PublishedPage page={page} locale={locale} />;
}
