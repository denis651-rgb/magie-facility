import type { Page } from "../src/payload-types";
import { contactMessages } from "../src/i18n/contact-messages";
import { asObject } from "./portable-content";

const whyText = [
  "eyebrow",
  "headline",
  "intro",
  "buttonLabel",
  "benefitsTitle",
  "benefitsIntro",
  "processTitle",
  "processIntro",
  "commitmentsTitle",
  "commitmentsIntro",
  "ctaTitle",
  "ctaDescription",
];
const icons = new Set([
  "calidad",
  "seguridad",
  "responsabilidad",
  "puntualidad",
  "compromiso",
  "mission",
]);
const texts = (source: Record<string, unknown>, keys: string[]) =>
  Object.fromEntries(
    keys
      .filter((k) => typeof source[k] === "string" || source[k] === null)
      .map((k) => [k, source[k]]),
  );
export function extraEditorial(
  value: unknown,
): Pick<Page, "whyChooseUs" | "contact"> {
  const data = asObject(value),
    result: Pick<Page, "whyChooseUs" | "contact"> = {};
  if (data.whyChooseUs !== undefined) {
    const source = asObject(data.whyChooseUs);
    const why: NonNullable<Page["whyChooseUs"]> = texts(source, whyText);
    if (typeof source.reviewed === "boolean") why.reviewed = source.reviewed;
    for (const key of ["benefits", "steps", "commitments"] as const) {
      if (source[key] === null) {
        why[key] = null;
        continue;
      }
      if (!Array.isArray(source[key])) continue;
      const rows = source[key].map((row) => {
        const item = asObject(row);
        const clean = texts(
          item,
          key === "commitments" ? ["text"] : ["title", "description"],
        );
        if (
          key === "benefits" &&
          typeof item.icon === "string" &&
          icons.has(item.icon)
        )
          clean.icon = item.icon;
        return clean;
      });
      Object.assign(why, { [key]: rows });
    }
    if (Object.keys(why).length) result.whyChooseUs = why;
  }
  if (data.contact !== undefined) {
    const source = asObject(data.contact);
    const contact = texts(
      source,
      Object.keys(contactMessages.es),
    ) as NonNullable<Page["contact"]>;
    if (
      source.submissionChannel === "whatsapp" ||
      source.submissionChannel === "email"
    )
      contact.submissionChannel = source.submissionChannel;
    if (typeof source.showSocial === "boolean")
      contact.showSocial = source.showSocial;
    if (typeof source.showFaq === "boolean") contact.showFaq = source.showFaq;
    if (typeof source.showVisit === "boolean") contact.showVisit = source.showVisit;
    if (typeof source.showMap === "boolean") contact.showMap = source.showMap;
    if (source.faqs === null) contact.faqs = null;
    if (Array.isArray(source.faqs)) {
      contact.faqs = source.faqs.map((row) => {
        const item = asObject(row);
        return {
          question: typeof item.question === "string" ? item.question : "",
          answer: typeof item.answer === "string" ? item.answer : "",
        };
      });
    }
    if (Object.keys(contact).length) result.contact = contact;
  }
  return result;
}
