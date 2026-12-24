"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { spanishAdminError } from "@/lib/admin-error-messages";
import "./admin-error-feedback.css";

const fieldSelector = ".field-type.error, .field-error, [aria-invalid='true'], [data-admin-invalid='true']";
const fieldContainer = ".field-type, .file-field, [data-admin-invalid='true']";
const openTabSelector = ".tabs-field__tab-button--has-error";
const closedGroupSelector = ".collapsible--collapsed.collapsible--style-error";
const controlSelector = "input:not([type='hidden']):not([disabled]):not([aria-hidden='true']), textarea:not([disabled]), select:not([disabled]), [role='combobox']:not([aria-disabled='true']), [contenteditable='true']";
const messageSelector = ".field-error .tooltip-content, .toast-error .toast-title, .toast-error .toast-description, .toast-error [data-title], [role='alert']";
const submitSelector = "button[type='submit'], input[type='submit'], #action-save, #action-save-draft, #action-publish, .form-submit button";

function visible(element: HTMLElement) {
  return Boolean(element.getClientRects().length) && getComputedStyle(element).visibility !== "hidden"
    && !element.closest("[hidden], [inert], [aria-hidden='true']");
}

function activeArea(): HTMLElement {
  const drawers = Array.from(document.querySelectorAll<HTMLElement>(".drawer--is-open")).filter(visible);
  return drawers.sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex)).at(-1) || document.body;
}

function invalidFields(area: ParentNode) {
  const fields = new Set<HTMLElement>();
  for (const item of area.querySelectorAll<HTMLElement>(fieldSelector)) {
    const field = item.closest<HTMLElement>(fieldContainer) || item;
    fields.add(field);
  }
  return fields;
}

function translateMessages() {
  for (const message of document.querySelectorAll<HTMLElement>(messageSelector)) {
    const walker = document.createTreeWalker(message, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const original = text.nodeValue;
      if (!original?.trim()) continue;
      const translated = spanishAdminError(original);
      if (translated !== original) text.nodeValue = translated;
    }
    const tooltip = message.closest<HTMLElement>(".field-error");
    if (tooltip?.title) {
      const translated = spanishAdminError(tooltip.title);
      if (translated !== tooltip.title) tooltip.title = translated;
    }
  }
}

function firstControl(field: HTMLElement): HTMLElement | undefined {
  if (field.matches(controlSelector) && visible(field)) return field;
  return Array.from(field.querySelectorAll<HTMLElement>(controlSelector)).find(visible)
    || Array.from(field.querySelectorAll<HTMLElement>("button:not([disabled])")).find(visible);
}

export default function AdminErrorFeedback({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    let frame = 0, timer = 0, sequence = 0;
    let deadline = 0, retryAfter = 0;
    let expanded = new WeakSet<HTMLElement>();
    const seenCustomAlerts = new WeakSet<Element>();
    const labelled = new Map<HTMLElement, { invalid: string | null; describedBy: string | null; messageId?: string }>();

    const restore = (input: HTMLElement, previous: { invalid: string | null; describedBy: string | null; messageId?: string }) => {
      if (input.getAttribute("aria-invalid") === "true") {
        if (previous.invalid === null) input.removeAttribute("aria-invalid");
        else input.setAttribute("aria-invalid", previous.invalid);
      }
      if (previous.messageId) {
        const remaining = (input.getAttribute("aria-describedby") || "").split(/\s+/).filter(id => id && id !== previous.messageId);
        if (remaining.length) input.setAttribute("aria-describedby", remaining.join(" "));
        else input.removeAttribute("aria-describedby");
      }
    };

    const syncAccessibility = (fields: Set<HTMLElement>) => {
      const current = new Set<HTMLElement>();
      for (const field of fields) {
        // Only label real field errors, not an aria-invalid marker we applied ourselves.
        if (!field.matches(".field-type.error, [data-admin-invalid='true']") && !field.querySelector(".field-error")) continue;
        const message = field.querySelector<HTMLElement>(".field-error, [data-admin-field-error], .company-map-field__error");
        if (message && !message.id) message.id = `magie-admin-error-${++sequence}`;
        if (message && !message.hasAttribute("role")) message.setAttribute("role", "alert");
        const inputs = field.matches(controlSelector) ? [field] : Array.from(field.querySelectorAll<HTMLElement>(controlSelector))
          .filter(input => input.closest(fieldContainer) === field);
        for (const input of inputs) {
          current.add(input);
          if (!labelled.has(input)) labelled.set(input, {
            invalid: input.getAttribute("aria-invalid"),
            describedBy: input.getAttribute("aria-describedby"),
            messageId: message?.id,
          });
          if (input.getAttribute("aria-invalid") !== "true") input.setAttribute("aria-invalid", "true");
          if (message?.id) {
            const previous = labelled.get(input)!;
            previous.messageId = message.id;
            const ids = (input.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
            if (!ids.includes(message.id)) input.setAttribute("aria-describedby", [...ids, message.id].join(" "));
          }
        }
      }
      for (const [input, previous] of labelled) {
        if (!current.has(input)) { restore(input, previous); labelled.delete(input); }
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(scan);
    };

    function scan() {
      frame = 0;
      translateMessages();
      const allFields = invalidFields(document);
      syncAccessibility(allFields);
      const area = activeArea();
      // Custom controls may validate without submitting the enclosing document.
      for (const alert of area.querySelectorAll<HTMLElement>("[data-admin-field-error], .company-map-field__error, [data-admin-invalid='true'] [role='alert']")) {
        if (visible(alert) && !seenCustomAlerts.has(alert)) {
          seenCustomAlerts.add(alert);
          if (!deadline) { deadline = Date.now() + 5000; retryAfter = Date.now(); }
        }
      }
      if (!deadline || Date.now() > deadline) { deadline = 0; return; }
      if (Date.now() < retryAfter) return;
      const fields = invalidFields(area);
      const candidates = Array.from(area.querySelectorAll<HTMLElement>(`${fieldSelector}, ${openTabSelector}, ${closedGroupSelector}`));
      for (const candidate of candidates) {
        if (!visible(candidate)) continue;
        if (candidate.matches(openTabSelector)) {
          const first = candidate.parentElement?.querySelector(openTabSelector);
          if (first !== candidate || candidate.classList.contains("tabs-field__tab-button--active") || expanded.has(candidate)) continue;
        } else if (!candidate.matches(closedGroupSelector)) {
          const field = candidate.closest<HTMLElement>(fieldContainer) || candidate;
          if (!fields.has(field) || !visible(field) || field.closest(".collapsible--collapsed")) continue;
          // Ignore our own aria-invalid attribute once the native error disappears.
          if (candidate.matches("[aria-invalid='true']") && labelled.has(candidate)
            && !field.matches(".field-type.error, [data-admin-invalid='true']") && !field.querySelector(".field-error")) continue;
          deadline = 0;
          const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
          field.scrollIntoView({ behavior, block: "center" });
          firstControl(field)?.focus({ preventScroll: true });
          return;
        }
        const toggle = candidate.matches(openTabSelector) ? candidate : candidate.querySelector<HTMLElement>(":scope > .collapsible__toggle-wrap > .collapsible__toggle");
        if (!toggle || expanded.has(candidate)) continue;
        expanded.add(candidate);
        candidate.scrollIntoView({ block: "center", behavior: "instant" });
        toggle.click();
        retryAfter = Date.now() + 300;
        window.clearTimeout(timer);
        timer = window.setTimeout(schedule, 320);
        return;
      }
    }

    function begin() {
      expanded = new WeakSet<HTMLElement>();
      deadline = Date.now() + 60_000;
      retryAfter = Date.now() + 350;
      window.clearTimeout(timer);
      timer = window.setTimeout(schedule, 360);
    }
    const handleClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(submitSelector)) begin();
    };
    const handleSubmit = () => begin();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["class", "aria-invalid", "data-admin-invalid", "data-type"] });
    document.addEventListener("click", handleClick, true);
    document.addEventListener("submit", handleSubmit, true);
    schedule();
    return () => {
      observer.disconnect();
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("submit", handleSubmit, true);
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      for (const [input, previous] of labelled) restore(input, previous);
    };
  }, [pathname]);
  return <>{children}</>;
}
