export type ContactValues = {
  firstName: string;
  lastName: string;
  city: string;
  subject: string;
  message: string;
};
export const contactLimits = {
  firstName: 80,
  lastName: 80,
  city: 120,
  subject: 180,
  message: 2000,
} as const;
export type ContactErrors = Partial<
  Record<keyof ContactValues, "required" | "tooLong" | "control">
>;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const key of Object.keys(contactLimits) as (keyof ContactValues)[]) {
    const value = values[key].trim();
    if (key !== "message" && !value) errors[key] = "required";
    else if (value.length > contactLimits[key]) errors[key] = "tooLong";
    else if (key !== "message" && /[\x00-\x1f\x7f]/.test(value))
      errors[key] = "control";
  }
  return errors;
}

export function validContactDestination(
  channel: "whatsapp" | "email",
  destination: string,
): boolean {
  return channel === "whatsapp"
    ? /^[1-9]\d{6,14}$/.test(destination.replace(/\D/g, ""))
    : /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(destination);
}

export function buildContactRequest(
  values: ContactValues,
  channel: "whatsapp" | "email",
  destination: string,
  labels: {
    firstNameLabel: string;
    lastNameLabel: string;
    cityLabel: string;
    subjectLabel: string;
    messageLabel: string;
    messagePrefix: string;
    requestHeading: string;
    requestService: string;
    requestName: string;
    requestCity: string;
    requestDetails: string;
    requestClosing: string;
  },
): string {
  if (Object.keys(validateContact(values)).length)
    throw new Error("Invalid contact form");
  if (!validContactDestination(channel, destination))
    throw new Error("Contact destination unavailable");
  const message = [
    labels.requestHeading,
    '',
    labels.messagePrefix,
    "",
    `${labels.requestService}: ${values.subject.trim()}`,
    `${labels.requestName}: ${values.firstName.trim()} ${values.lastName.trim()}`,
    `${labels.requestCity}: ${values.city.trim()}`,
    ...(values.message.trim()
      ? ["", `${labels.requestDetails}:`, values.message.trim()]
      : []),
    '',
    labels.requestClosing,
  ].join("\n");
  return channel === "whatsapp"
    ? `https://wa.me/${destination.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`
    : `mailto:${destination}?subject=${encodeURIComponent(values.subject.trim())}&body=${encodeURIComponent(message)}`;
}
