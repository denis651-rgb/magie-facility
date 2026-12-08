"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useRef, useState, type FormEvent } from "react";
import type { ContactCopy } from "@/i18n/contact-messages";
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
}: {
  copy: ContactCopy;
  channel: "whatsapp" | "email";
  destination: string;
}) {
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
        className="contact-form"
        onSubmit={submit}
        noValidate
        aria-labelledby="contact-form-title"
      >
        <div className="contact-form-heading">
          <p className="contact-kicker">MAGIE · CONTACT</p>
          <h2 id="contact-form-title">{copy.formTitle}</h2>
          <p>{copy.formDescription}</p>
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
                  <label htmlFor={common.id}>
                    {field.label}
                    {name !== "message" ? (
                      <span aria-hidden="true"> *</span>
                    ) : (
                      <span className="contact-optional">
                        {" "}
                        ({copy.optional})
                      </span>
                    )}
                  </label>
                  {name === "message" ? (
                    <textarea {...common} rows={5} />
                  ) : (
                    <input {...common} type="text" />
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
            type="submit"
            className="contact-submit"
            disabled={!available}
          >
            {copy.buttonLabel}
            <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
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
