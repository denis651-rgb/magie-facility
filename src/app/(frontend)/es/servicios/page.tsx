import { redirect } from "next/navigation";
import { publicCatalogPath } from "@/lib/public-pages";
import ServicesLanding from "@/components/services/ServicesLanding";
export const dynamic = "force-dynamic";
export default async function ServicesPage() {
  const path = await publicCatalogPath("es");
  if (path !== "/es/servicios") redirect(path);
  return <ServicesLanding locale="es" />;
}
