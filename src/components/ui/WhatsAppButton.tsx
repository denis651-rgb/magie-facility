"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";

import { useEffect, useId, useRef, useState } from "react";
import { buildWhatsAppUrl } from "../../lib/whatsapp";

type Props = {
  phone: string;
  message: string;
  label?: string;
  className?: string;
  welcomeText?: string;
  locale?: Locale;
};

export function WhatsAppButton({
  phone,
  message,
  label,
  className,
  welcomeText,
  locale = "es",
}: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const panelID = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const t = publicMessages[locale];

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div
      className="whatsapp-widget"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          close();
        }
      }}
    >
      {open && (
        <section
          className="whatsapp-widget__panel"
          id={panelID}
          role="dialog"
          aria-label={t.widgetContact}
        >
          <div className="whatsapp-widget__welcome">
            <button
              className="whatsapp-widget__close"
              type="button"
              onClick={close}
              aria-label={t.close}
            >
              <SiteIcon name="close" />
            </button>
            <p>{welcomeText || t.widgetWelcome}</p>
          </div>
          <div className="whatsapp-widget__body">
            <p className="whatsapp-widget__greeting">
              {label || t.widgetHello}
            </p>
            <label htmlFor={panelID + "-message"}>{t.yourMessage}</label>
            <textarea
              ref={input}
              id={panelID + "-message"}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder={message}
            />
            <a
              className="whatsapp-widget__send"
              href={buildWhatsAppUrl(phone, draft.trim() || message)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.continueWhatsApp} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
            </a>
            <small>{t.conversationContinues}</small>
          </div>
        </section>
      )}
      <button
        ref={trigger}
        className={className}
        type="button"
        aria-expanded={open}
        aria-controls={panelID}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <SiteIcon name="message" />
        {label || t.widgetHello}
      </button>
    </div>
  );
}
