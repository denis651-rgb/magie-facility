"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useState, type FormEvent } from "react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/i18n/config";

export type HomeQuoteCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  badge: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  cantonLabel: string;
  cantonPlaceholder: string;
  serviceLabel: string;
  servicePlaceholder: string;
  servicesList: string[];
  messageLabel: string;
  messagePlaceholder: string;
  submitButton: string;
  disclaimer: string;
  directWhatsAppPrompt: string;
};

type Props = {
  locale: Locale;
  phone: string;
  copy: HomeQuoteCopy;
};

export default function HomeQuoteForm({ locale, phone, copy }: Props) {
  const [name, setName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [canton, setCanton] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const lines = [
      `*Solicitud de Cotización — MAGIE Facility Service*`,
      `*Nombre:* ${name.trim()}`,
      contactPhone.trim() && `*Teléfono/WhatsApp:* ${contactPhone.trim()}`,
      canton.trim() && `*Cantón / Ciudad:* ${canton.trim()}`,
      service.trim() && `*Servicio solicitado:* ${service.trim()}`,
      message.trim() && `*Detalles del espacio:* ${message.trim()}`,
    ].filter(Boolean) as string[];

    const finalMessage = lines.join("\n");
    const targetUrl = phone
      ? buildWhatsAppUrl(phone, finalMessage)
      : `mailto:info@magie-service.ch?subject=${encodeURIComponent("Solicitud de Cotización")}&body=${encodeURIComponent(finalMessage)}`;

    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="magie-home-quote" id="cotizacion" aria-labelledby="magie-quote-heading">
      <div className="magie-home-quote__inner">
        <div className="magie-home-quote__header">
          <p className="magie-home__eyebrow">{copy.eyebrow}</p>
          <h2 id="magie-quote-heading">{copy.title}</h2>
          <p className="magie-home-quote__intro">{copy.intro}</p>
          <div className="magie-home-quote__guarantee-note">
            <span className="magie-home-quote__badge-icon" aria-hidden="true"><SiteIcon name="check" /></span>
            <span>{copy.badge}</span>
          </div>
        </div>

        <form className="magie-home-quote__form" onSubmit={handleSubmit}>
          <div className="magie-home-quote__grid">
            <div className="magie-home-quote__field">
              <label htmlFor="quote-name">{copy.nameLabel}</label>
              <input
                id="quote-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={copy.namePlaceholder}
              />
            </div>

            <div className="magie-home-quote__field">
              <label htmlFor="quote-phone">{copy.phoneLabel}</label>
              <input
                id="quote-phone"
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder={copy.phonePlaceholder}
              />
            </div>

            <div className="magie-home-quote__field">
              <label htmlFor="quote-canton">{copy.cantonLabel}</label>
              <input
                id="quote-canton"
                type="text"
                value={canton}
                onChange={(e) => setCanton(e.target.value)}
                placeholder={copy.cantonPlaceholder}
              />
            </div>

            <div className="magie-home-quote__field">
              <label htmlFor="quote-service">{copy.serviceLabel}</label>
              <select
                id="quote-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                required
              >
                <option value="">{copy.servicePlaceholder}</option>
                {copy.servicesList.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="magie-home-quote__field magie-home-quote__field--full">
            <label htmlFor="quote-message">{copy.messageLabel}</label>
            <textarea
              id="quote-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.messagePlaceholder}
            />
          </div>

          <div className="magie-home-quote__actions">
            <button type="submit" className="magie-home__button magie-home__button--primary">
              {copy.submitButton} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
            </button>
            <p className="magie-home-quote__disclaimer">{copy.disclaimer}</p>
          </div>
        </form>
      </div>
    </section>
  );
}
