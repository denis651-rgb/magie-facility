"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useState, type FormEvent } from "react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { CompanyCopy } from "./copy";

type Props = {
  phone?: string;
  email?: string;
  services: string[];
  copy: CompanyCopy;
};

export default function ContactForm({ phone, email, services, copy: c }: Props) {
  const [error, setError] = useState("");
  const available = Boolean(phone || email);

  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") || "").trim();
    const message = String(fields.get("message") || "").trim();
    if (!name || !message) {
      setError(c.validation);
      return;
    }
    setError("");
    const location = String(fields.get("location") || "").trim();
    const service = String(fields.get("service") || "").trim();
    const text = [
      c.enquiry,
      `${c.name}: ${name}`,
      location && `${c.location}: ${location}`,
      service && `${c.service}: ${service}`,
      message,
    ].filter(Boolean).join("\n\n");
    const destination = phone
      ? buildWhatsAppUrl(phone, text)
      : `mailto:${email}?subject=${encodeURIComponent(c.contactSubject)}&body=${encodeURIComponent(text)}`;
    window.location.assign(destination);
  }

  if (!available) return <div className="mf-contact-form mf-contact-form--unavailable"><h2>{c.contactFormTitle}</h2><p>{c.noContact}</p></div>;

  return (
    <form className="mf-contact-form" onSubmit={prepareMessage}>
      <h2>{c.contactFormTitle}</h2>
      <div className="mf-contact-form__row">
        <label htmlFor="contact-name">{c.name}<input id="contact-name" name="name" autoComplete="name" required maxLength={100} placeholder={c.namePlaceholder} /></label>
        <label htmlFor="contact-location">{c.location}<input id="contact-location" name="location" autoComplete="address-level2" maxLength={160} placeholder={c.locationPlaceholder} /></label>
      </div>
      <label htmlFor="contact-service">{c.service}
        <select id="contact-service" name="service" defaultValue="">
          <option value="">{c.selectService}</option>
          {services.map((service) => <option key={service} value={service}>{service}</option>)}
          <option value={c.otherService}>{c.otherService}</option>
        </select>
      </label>
      <label htmlFor="contact-message">{c.message}<textarea id="contact-message" name="message" rows={5} required maxLength={1800} placeholder={c.messagePlaceholder} aria-describedby={error ? "contact-error" : undefined} /></label>
      {error && <p className="mf-contact-form__error" role="alert" id="contact-error">{error}</p>}
      <button type="submit" className="mf-button">{phone ? c.sendWhatsApp : c.sendEmail}<span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span></button>
      <p className="mf-contact-form__note">{phone ? c.whatsappHint : c.emailHint}</p>
    </form>
  );
}
