"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { readCatalogVisit } from "@/lib/catalog-visit";
export default function CatalogBackLink({
  catalogPath,
  label,
}: {
  catalogPath: string;
  label: string;
}) {
  const pathname = usePathname();
  const [token, setToken] = useState<string>();
  useEffect(() => {
    const visit = readCatalogVisit(catalogPath);
    setToken(visit?.service === pathname ? visit.token : undefined);
  }, [catalogPath, pathname]);
  return (
    <Link
      className="text-link service-info__back"
      href={
        token
          ? catalogPath + "?catalogReturn=" + encodeURIComponent(token)
          : catalogPath + "#catalog-results-start"
      }
      scroll={!token}
    >
      <SiteIcon name="arrow-left" /> {label}
    </Link>
  );
}
