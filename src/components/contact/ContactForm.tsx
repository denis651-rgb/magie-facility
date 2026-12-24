"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useRef, useState, type FormEvent } from "react";
import type { ContactCopy } from "@/i18n/contact-messages";
import ContactText, {type ContactVisualControls} from './ContactText';
import {usePageVisual} from '@/components/visual-editor/PageVisualContext';
import {
  buildContactRequest,
  contactLimits,
  validateContact,
  validContactDestination,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact-form";

export default function ContactForm({
  copy,
  channel,
  destination,
  visualControls,
  reveal = false,
}: {
  copy: ContactCopy;
  channel: "whatsapp" | "email";
  destination: string;
  visualControls?: ContactVisualControls;
  reveal?: boolean;
}) {
  const pageEditor=usePageVisual();
  if (!visualControls && pageEditor) visualControls={editable:false,onChange:()=>{}};
  const [values, setValues] = useState<ContactValues>({
    firstName: "",
    lastName: "",
    city: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [prepared, setPrepared] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const available = validContactDestination(channel, destination);
  const fields = [
    {
      name: "firstName",
      label: copy.firstNameLabel,
      placeholder: copy.firstNamePlaceholder,
      autocomplete: "given-name",
    },
    {
      name: "lastName",
      label: copy.lastNameLabel,
      placeholder: copy.lastNamePlaceholder,
      autocomplete: "family-name",
    },
    {
      name: "city",
      label: copy.cityLabel,
      placeholder: copy.cityPlaceholder,
      autocomplete: "address-level2",
    },
    {
      name: "subject",
      label: copy.subjectLabel,
      placeholder: copy.subjectPlaceholder,
      autocomplete: "off",
    },
    {
      name: "message",
      label: copy.messageLabel,
      placeholder: copy.messagePlaceholder,
      autocomplete: "off",
    },
  ] as const;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (visualControls) return;
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${first}"]`)
        ?.focus();
      return;
    }
    if (!available) return;
    setPrepared(buildContactRequest(values, channel, destination, copy));
    dialog.current?.showModal();
  }
  return (
    <>
      <form
        className="contact-form" data-site-reveal={reveal && !visualControls ? "up" : undefined}
        onSubmit={submit}
        noValidate
        aria-labelledby="contact-form-title"
      >
        <div className="contact-form-heading">
          <p className="contact-kicker">MAGIE · CONTACT</p>
          <ContactText field="formTitle" value={copy.formTitle} label="Título del formulario" as="h2" id="contact-form-title" controls={visualControls} />
          <ContactText field="formDescription" value={copy.formDescription} label="Descripción del formulario" as="p" controls={visualControls} />
        </div>
        <div className="contact-form-body">
          <div className="contact-fields">
            {fields.map((field) => {
              const name = field.name;
              const error = errors[name];
              const common = {
                id: `contact-${name}`,
                name,
                placeholder: field.placeholder,
                autoComplete: field.autocomplete,
                value: values[name],
                maxLength: contactLimits[name],
                required: name !== "message",
                "aria-invalid": Boolean(error),
                "aria-describedby": error ? `contact-${name}-error` : undefined,
                onChange: (
                  event: React.ChangeEvent<
                    HTMLInputElement | HTMLTextAreaElement
                  >,
                ) => {
                  setValues((previous) => ({
                    ...previous,
                    [name]: event.target.value,
                  }));
                  setErrors((previous) => ({ ...previous, [name]: undefined }));
                },
              };
              return (
                <div
                  key={name}
                  className={`contact-field${name === "firstName" || name === "lastName" ? "" : " contact-field-wide"}`}
                >
                  <label htmlFor={visualControls ? undefined : common.id}>
                    <ContactText field={`${name}Label`} value={field.label} label={`Etiqueta: ${field.label}`} controls={visualControls} />
                    {name !== "message" ? (
                      <span aria-hidden="true"> *</span>
                    ) : (
                      <span className="contact-optional">
                        {" "}
                        ({copy.optional})
                      </span>
                    )}
                  </label>
                  {visualControls?.editable ? (
                    <div className={`contact-placeholder-edit${name === 'message' ? ' is-message' : ''}`}>
                      <ContactText field={`${name}Placeholder`} value={field.placeholder} label={`Ayuda: ${field.label}`} as={name === 'message' ? 'p' : 'span'} controls={visualControls} />
                    </div>
                  ) : name === "message" ? (
                    <textarea {...common} rows={5} readOnly={Boolean(visualControls)} />
                  ) : (
                    <input {...common} type="text" readOnly={Boolean(visualControls)} />
                  )}
                  {error && (
                    <span
                      className="contact-field-error"
                      id={`contact-${name}-error`}
                    >
                      {error === "tooLong"
                        ? copy.tooLong
                        : error === "control"
                          ? copy.invalidControl
                          : copy.invalid}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <p className="contact-required">{copy.required}</p>
          <button
            type={visualControls ? 'button' : 'submit'}
            className="contact-submit"
            disabled={!available && !visualControls}
          >
            <ContactText field="buttonLabel" value={copy.buttonLabel} label="Texto del botón de solicitud" controls={visualControls} />
            <span aria-hidden="true"><SiteIcon name="arrow-up-right"/></span>
          </button>
          <p
            className="contact-form-note"
            role={!available ? "status" : undefined}
          >
            {available
              ? channel === "whatsapp"
                ? copy.whatsappNote
                : copy.emailNote
              : copy.unavailable}
          </p>
        </div>
      </form>
      <dialog
        ref={dialog}
        className="contact-review"
        aria-labelledby="contact-review-title"
        aria-describedby="contact-review-description"
      >
        <button
          type="button"
          className="contact-review-close"
          onClick={() => dialog.current?.close()}
          aria-label={copy.close}
        >
          <SiteIcon name="close" />
        </button>
        <h2 id="contact-review-title">{copy.reviewTitle}</h2>
        <p id="contact-review-description">{copy.reviewIntro}</p>
        <dl>
          {fields.map((field) => (
            <div key={field.name}>
              <dt>{field.label}</dt>
              <dd>{values[field.name].trim() || copy.noMessage}</dd>
            </div>
          ))}
        </dl>
        <p className="contact-destination">
          {channel === "whatsapp" ? "WhatsApp" : copy.email}: {destination}
        </p>
        <div className="contact-review-actions">
          <button type="button" onClick={() => dialog.current?.close()}>
            {copy.edit}
          </button>
          <a
            href={prepared || undefined}
            target="_blank"
            rel="noopener noreferrer"
          >
            {channel === "whatsapp" ? copy.openWhatsapp : copy.openEmail} <SiteIcon name="arrow-up-right" />
          </a>
        </div>
      </dialog>
    </>
  );
}
