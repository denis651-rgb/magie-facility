"use client";

import { useFormFields } from "@payloadcms/ui";
import { useEffect, useMemo, useState } from "react";

import "./site-settings-editor.css";
import { framedBrandUrl } from "@/lib/brand-media";
import type { Media } from "@/payload-types";

type MediaValue = number | string | { id?: number | string; url?: string | null; filename?: string | null } | null | undefined;

function mediaId(value: MediaValue): string | number | null {
  if (value == null || value === "") return null;
  if (typeof value === "number" || typeof value === "string") return value;
  if (typeof value === "object" && value.id != null && value.id !== "") return value.id;
  return null;
}

function mediaUrlFromValue(value: MediaValue): string | null {
  if (value && typeof value === "object" && typeof value.url === "string" && value.url) return value.url;
  return null;
}

export default function SiteSettingsLiveField() {
  const faviconValue = useFormFields(([fields]) => fields.favicon?.value as MediaValue);
  const whatsappDefaultMessage = useFormFields(
    ([fields]) => (fields.whatsappDefaultMessage?.value as string | undefined) ?? "",
  );

  const directUrl = useMemo(() => mediaUrlFromValue(faviconValue), [faviconValue]);
  const id = useMemo(() => mediaId(faviconValue), [faviconValue]);
  const [fetchedUrl, setFetchedUrl] = useState<string | null>(null);
  const [companyLogo, setCompanyLogo] = useState<number | Media | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/globals/company-settings?depth=1", { signal: controller.signal })
      .then(async (response) => {
        if (response.ok) {
          const company = await response.json();
          if (!controller.signal.aborted) setCompanyLogo(company.logo ?? null);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (directUrl) {
      setFetchedUrl(directUrl);
      return;
    }
    if (!id) {
      setFetchedUrl(null);
      return;
    }
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(`/api/media/${id}?depth=0`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("no");
        const data = (await res.json()) as { url?: string | null; thumbnailURL?: string | null };
        setFetchedUrl(data.thumbnailURL || data.url || null);
      } catch {
        if (!controller.signal.aborted) setFetchedUrl(null);
      }
    })();
    return () => controller.abort();
  }, [directUrl, id]);

  const faviconSrc = companyLogo ? framedBrandUrl(companyLogo) : directUrl || fetchedUrl || "/media/favicon";
  const message =
    whatsappDefaultMessage.trim() ||
    "Hola, me gustaría recibir más información sobre sus servicios de limpieza.";

  return (
    <section className="site-settings-live" aria-label="Vista previa de configuración">
      <div className="site-settings-live__intro">
        <p className="site-settings-live__eyebrow">Vista previa en tiempo real</p>
        <h3 className="site-settings-live__title">Así se verá en tu sitio</h3>
        <p className="site-settings-live__lead">
          Los cambios que hagas abajo se reflejan aquí al instante. Guarda para aplicarlos en la web.
        </p>
      </div>

      <div className="site-settings-live__grid">
        <div className="site-settings-live__card">
          <div className="site-settings-live__card-head">
            <span className="site-settings-live__badge">Ícono del sitio</span>
            <span className="site-settings-live__hint">Pestaña del navegador</span>
          </div>

          <div className="site-settings-live__browser" aria-hidden="true">
            <div className="site-settings-live__browser-bar">
              <span className="site-settings-live__dots">
                <i />
                <i />
                <i />
              </span>
              <div className="site-settings-live__tab">
                <span className="site-settings-live__tab-icon">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={faviconSrc} alt="" />
                </span>
                <span className="site-settings-live__tab-title">MAGIE Facility Service</span>
                <span className="site-settings-live__tab-close">×</span>
              </div>
            </div>
            <div className="site-settings-live__browser-url">
              <span className="site-settings-live__lock">{"🔒"}</span>
              <span>magie-facility.ch</span>
            </div>
          </div>

          <p className="site-settings-live__note">
            {companyLogo ? "La pestaña utiliza el encuadre circular del logotipo de la empresa." : "Este ícono se usa cuando no hay un logotipo de empresa seleccionado."}
          </p>
        </div>

        <div className="site-settings-live__card">
          <div className="site-settings-live__card-head">
            <span className="site-settings-live__badge site-settings-live__badge--wa">WhatsApp</span>
            <span className="site-settings-live__hint">Mensaje inicial</span>
          </div>

          <div className="site-settings-live__wa" aria-hidden="true">
            <div className="site-settings-live__wa-top">
              <div className="site-settings-live__wa-avatar">
                <span>MG</span>
              </div>
              <div className="site-settings-live__wa-meta">
                <strong>MAGIE Facility Service</strong>
                <span>en línea</span>
              </div>
            </div>
            <div className="site-settings-live__wa-body">
              <div className="site-settings-live__wa-bubble">
                <p>{message}</p>
                <span className="site-settings-live__wa-time">
                  Ahora <span className="site-settings-live__wa-ticks">{"✓✓"}</span>
                </span>
              </div>
            </div>
            <div className="site-settings-live__wa-compose">
              <span>Escribe un mensaje</span>
              <span className="site-settings-live__wa-send" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
                </svg>
              </span>
            </div>
          </div>

          <p className="site-settings-live__note">
            Este es el mensaje que verán las personas al abrir WhatsApp desde tu web.
          </p>
        </div>
      </div>
    </section>
  );
}
