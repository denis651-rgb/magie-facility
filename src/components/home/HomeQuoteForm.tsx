"use client";

import PageText from "@/components/visual-editor/PageText";
import {usePageVisual} from "@/components/visual-editor/PageVisualContext";
import {getHomeCopy} from "@/lib/home-content";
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

export default function HomeQuoteForm({ locale, phone, copy:initialCopy }: Props) {
  const editor=usePageVisual();
  const copy=editor ? getHomeCopy(locale,editor.page.homeContent).quoteForm : initialCopy;
  const [name, setName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [canton, setCanton] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (editor) return;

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
          <PageText as="p" className="magie-home__eyebrow" path="homeContent.quoteForm.eyebrow" label="Texto de presupuesto de Inicio" value={copy.eyebrow} multiline/>
          <PageText as="h2" id="magie-quote-heading" path="homeContent.quoteForm.title" label="Texto de presupuesto de Inicio" value={copy.title} multiline/>
          <PageText as="p" className="magie-home-quote__intro" path="homeContent.quoteForm.intro" label="Texto de presupuesto de Inicio" value={copy.intro} multiline/>
          <div className="magie-home-quote__guarantee-note">
            <span className="magie-home-quote__badge-icon" aria-hidden="true">✓</span>
            <PageText as="span" path="homeContent.quoteForm.badge" label="Texto de presupuesto de Inicio" value={copy.badge} multiline/>
          </div>
        </div>

        <form className="magie-home-quote__form" onSubmit={handleSubmit}>
          <div className="magie-home-quote__grid">
            <div className="magie-home-quote__field">
              <label htmlFor="quote-name"><PageText path="homeContent.quoteForm.nameLabel" label="Etiqueta del formulario de Inicio" value={copy.nameLabel}/></label>
              {editor?.editable ? <div className="visual-field-placeholder"><PageText path="homeContent.quoteForm.namePlaceholder" label="Ayuda del formulario de Inicio" value={copy.namePlaceholder} multiline/></div> : (<input
                id="quote-name" readOnly={Boolean(editor)}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={copy.namePlaceholder}
              />)}
            </div>

            <div className="magie-home-quote__field">
              <label htmlFor="quote-phone"><PageText path="homeContent.quoteForm.phoneLabel" label="Etiqueta del formulario de Inicio" value={copy.phoneLabel}/></label>
              {editor?.editable ? <div className="visual-field-placeholder"><PageText path="homeContent.quoteForm.phonePlaceholder" label="Ayuda del formulario de Inicio" value={copy.phonePlaceholder} multiline/></div> : (<input
                id="quote-phone" readOnly={Boolean(editor)}
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder={copy.phonePlaceholder}
              />)}
            </div>

            <div className="magie-home-quote__field">
              <label htmlFor="quote-canton"><PageText path="homeContent.quoteForm.cantonLabel" label="Etiqueta del formulario de Inicio" value={copy.cantonLabel}/></label>
              {editor?.editable ? <div className="visual-field-placeholder"><PageText path="homeContent.quoteForm.cantonPlaceholder" label="Ayuda del formulario de Inicio" value={copy.cantonPlaceholder} multiline/></div> : (<input
                id="quote-canton" readOnly={Boolean(editor)}
                type="text"
                value={canton}
                onChange={(e) => setCanton(e.target.value)}
                placeholder={copy.cantonPlaceholder}
              />)}
            </div>

            <div className="magie-home-quote__field">
              <label htmlFor="quote-service"><PageText path="homeContent.quoteForm.serviceLabel" label="Etiqueta del formulario de Inicio" value={copy.serviceLabel}/></label>
              <select
                id="quote-service" disabled={Boolean(editor)}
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
            <label htmlFor="quote-message"><PageText path="homeContent.quoteForm.messageLabel" label="Etiqueta del formulario de Inicio" value={copy.messageLabel}/></label>
            {editor?.editable ? <div className="visual-field-placeholder"><PageText path="homeContent.quoteForm.messagePlaceholder" label="Ayuda del formulario de Inicio" value={copy.messagePlaceholder} multiline/></div> : (<textarea
              id="quote-message" readOnly={Boolean(editor)}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.messagePlaceholder}
            />)}
          </div>

          <div className="magie-home-quote__actions">
            <button type={editor ? "button" : "submit"} className="magie-home__button magie-home__button--primary">
              <PageText path="homeContent.quoteForm.submitButton" label="Etiqueta del formulario de Inicio" value={copy.submitButton}/> <span className="magie-home__button-icon" aria-hidden="true">↗</span>
            </button>
            <PageText as="p" className="magie-home-quote__disclaimer" path="homeContent.quoteForm.disclaimer" label="Texto de presupuesto de Inicio" value={copy.disclaimer} multiline/>
          </div>
        </form>
      </div>
    </section>
  );
}
