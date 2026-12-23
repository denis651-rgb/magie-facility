"use client";

import { useListQuery } from "@payloadcms/ui";
import { useEffect, useState } from "react";
import type { Where } from "payload";
import styles from "./media-storage-panel.module.css";

type PageOption = { key: string; label: string; ids: number[] };
const matchingIds = (ids: number[]) => (ids.length ? ids : [-1]).map(String).sort().join(",");

export default function MediaPageFilter() {
  const { query, refineListData } = useListQuery();
  const [options, setOptions] = useState<PageOption[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/media/page-filter", { cache: "no-store", signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(setOptions)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const current = query.where?.id;
  const rawIds = current && !Array.isArray(current) ? current.in : undefined;
  const signature = Array.isArray(rawIds) ? rawIds.map(String).sort().join(",") : typeof rawIds === "string" ? rawIds.split(",").sort().join(",") : "";
  const active = options.find(option => option.key === selected && matchingIds(option.ids) === signature)
    ?? options.find(option => matchingIds(option.ids) === signature);

  async function change(key: string) {
    setLoading(true);
    try {
      const response = await fetch("/api/media/page-filter", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const freshOptions: PageOption[] = await response.json();
      const option = freshOptions.find(item => item.key === key);
      const where: Where = { ...query.where };
      if (active) delete where.id;
      if (option) where.id = { in: option.ids.length ? option.ids : [-1] };
      setOptions(freshOptions);
      setSelected(key);
      await refineListData({ where, page: 1 });
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return <div className={styles.pageFilter}>
    <label htmlFor="media-page-filter">Filtrar por página</label>
    <select id="media-page-filter" value={active?.key ?? ""} disabled={loading || failed} onChange={event => void change(event.target.value)}>
      <option value="">Todas las imágenes</option>
      {options.map(option => <option value={option.key} key={option.key}>{option.label} ({option.ids.length})</option>)}
    </select>
    {loading && <span role="status">Cargando páginas…</span>}
    {failed && <span role="alert">No se pudieron cargar las páginas. Recarga la biblioteca.</span>}
  </div>;
}
