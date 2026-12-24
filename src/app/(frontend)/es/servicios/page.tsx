import { pageShareMetadata, shareMetadata, sharePageByDesign } from "@/lib/share-metadata";
import { redirect } from "next/navigation";
import { publicCatalogPath } from "@/lib/public-pages";
import ServicesLanding from "@/components/services/ServicesLanding";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const page = await sharePageByDesign("es", "services");
  return page ? pageShareMetadata(page, "es") : shareMetadata("es", "/es/servicios", undefined, "services");
}
export default async function ServicesPage() {
  const path = await publicCatalogPath("es");
  if (path !== "/es/servicios") redirect(path);
  return <ServicesLanding locale="es" />;
}
