"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { isLocale } from "@/i18n/config";
import { mascotMessages } from "@/i18n/mascot-messages";
import { publicMessages } from "@/i18n/public-messages";
import { contactSegments } from "@/lib/menu-routes";
import type { PublicServiceGroup } from "@/lib/public-services";
import { buildInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import "./floating-whatsapp.css";

type ServiceOption = { id: string; label: string; message: string };

function buildServiceOptions(groups: PublicServiceGroup[]): { primary: ServiceOption[]; more: ServiceOption[] } {
  const primary: ServiceOption[] = [];
  const more: ServiceOption[] = [];
  for (const group of groups) {
    if (group.services.length > 0) {
      for (const service of group.services) {
        more.push({ id: `service-${service.id}`, label: service.title, message: service.title });
      }
    } else {
      primary.push({ id: `group-${group.id}`, label: group.name, message: group.name });
    }
  }
  return { primary, more };
}

function MascotFigure({ className = "" }: { className?: string }) {
  return (
    <span className={`magie-mascot__figure ${className}`.trim()} aria-hidden="true">
      <img src="/mascot-magie.gif" alt="" className="magie-mascot__img" draggable={false} />
    </span>
  );
}

export default function FloatingWhatsApp({
  phone,
  serviceGroups,
  defaultMessage,
}: {
  phone: string;
  serviceGroups: PublicServiceGroup[];
  defaultMessage?: string | null;
}) {
  const segment = usePathname().split("/")[1];
  const locale = isLocale(segment) ? segment : "es";
  const copy = publicMessages[locale];
  const m = mascotMessages[locale];
  const panelId = useId();
  const digits = phone.replace(/\D/g, "");
  const available = /^[1-9]\d{6,14}$/.test(digits);
  const [open, setOpen] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [step, setStep] = useState<"services" | "more" | "details">("services");
  const [selected, setSelected] = useState<ServiceOption | null>(null);
  const [otherMode, setOtherMode] = useState(false);
  const [details, setDetails] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; originLeft: number; originTop: number; moved: boolean } | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { primary, more } = buildServiceOptions(serviceGroups);
  const firstOptions = primary.length > 0 ? primary : more;
  const extraOptions = primary.length > 0 ? more : [];
  const visibleOptions = firstOptions.slice(0, 4);
  const moreOptions = [...firstOptions.slice(4), ...extraOptions];
  const hasMore = moreOptions.length > 0;
  const contactHref = `/${locale}/${contactSegments[locale]}`;
  const panelWidth = 320;

  useEffect(() => {
    if (open || bubbleDismissed) return;
    const show = window.setTimeout(() => setBubbleVisible(true), 900);
    const hide = window.setTimeout(() => {
      setBubbleVisible(false);
      setBubbleDismissed(true);
    }, 11000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [open, bubbleDismissed]);

  useEffect(() => {
    const clamp = (left: number, top: number) => {
      const width = rootRef.current?.offsetWidth || 140;
      const height = rootRef.current?.offsetHeight || 140;
      const maxLeft = Math.max(8, window.innerWidth - width - 8);
      const maxTop = Math.max(8, window.innerHeight - height - 8);
      return { left: Math.min(maxLeft, Math.max(8, left)), top: Math.min(maxTop, Math.max(8, top)) };
    };
    const onResize = () => setPos((current) => (current ? clamp(current.left, current.top) : current));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function resetChat() {
    setStep("services");
    setSelected(null);
    setOtherMode(false);
    setDetails("");
  }

  function openChat() {
    setBubbleVisible(false);
    setBubbleDismissed(true);
    setOpen(true);
  }

  function onTriggerPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      moved: false,
    };
  }

  function onTriggerPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    if (!dragging) setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    const width = rootRef.current?.offsetWidth || 140;
    const height = rootRef.current?.offsetHeight || 140;
    const maxLeft = Math.max(8, window.innerWidth - width - 8);
    const maxTop = Math.max(8, window.innerHeight - height - 8);
    const left = Math.min(maxLeft, Math.max(8, drag.originLeft + dx));
    const top = Math.min(maxTop, Math.max(8, drag.originTop + dy));
    setPos({ left, top });
  }

  function onTriggerPointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const wasDrag = drag.moved;
    dragRef.current = null;
    if (wasDrag) {
      event.preventDefault();
      event.stopPropagation();
      window.setTimeout(() => setDragging(false), 0);
    } else {
      setDragging(false);
    }
  }

  function closeChat() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function chooseService(option: ServiceOption) {
    setSelected(option);
    setOtherMode(false);
    setStep("details");
  }

  function chooseOther() {
    setSelected(null);
    setOtherMode(true);
    setStep("details");
  }

  function send() {
    if (!available) return;
    const service = otherMode ? null : selected?.message;
    const message = buildInquiryMessage(service, details, {
      quoteMessage: defaultMessage || copy.quoteMessage,
      quoteService: copy.quoteService,
    });
    if (otherMode && !details.trim()) return;
    const url = buildWhatsAppUrl(digits, message);
    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
    resetChat();
  }

  const directUrl = available
    ? buildWhatsAppUrl(digits, defaultMessage || copy.quoteMessage)
    : contactHref;

  const rootWidth = rootRef.current?.offsetWidth || 140;
  const rootHeight = rootRef.current?.offsetHeight || 140;
  const viewportW = typeof window !== "undefined" ? document.documentElement.clientWidth : 1200;
  const viewportH = typeof window !== "undefined" ? document.documentElement.clientHeight : 800;
  const rootRect = typeof window !== "undefined" ? rootRef.current?.getBoundingClientRect() : null;
  const anchorLeft = pos?.left ?? (rootRect ? rootRect.left : Math.max(8, viewportW - rootWidth - 24));
  const anchorTop = pos?.top ?? (rootRect ? rootRect.top : Math.max(8, viewportH - rootHeight - 24));
  const panelSide = anchorLeft > viewportW / 2 ? "left" : "right";
  const panelVertical = anchorTop < viewportH / 2 ? "below" : "above";
  const margin = 10;
  const bubbleWidth = Math.min(300, viewportW - margin * 2);
  const actualPanelWidth = Math.min(panelWidth, viewportW - margin * 2);
  const maxLeft = Math.max(margin, viewportW - actualPanelWidth - margin);
  const minLeft = margin;
  const anchoredLeft = panelSide === "left" ? anchorLeft + rootWidth - actualPanelWidth : anchorLeft;
  const panelLeft = Math.min(maxLeft, Math.max(minLeft, anchoredLeft));
  const panelOffset = panelLeft - anchorLeft;
  const bubbleBias = viewportW <= 760 ? 18 : 0;
  const bubbleLeft = Math.min(
    Math.max(margin, anchorLeft + rootWidth - bubbleWidth - bubbleBias),
    Math.max(margin, viewportW - bubbleWidth - margin),
  );
  const bubbleOffset = bubbleLeft - anchorLeft;
  const bubbleTailLeft = Math.min(
    Math.max(22, anchorLeft + rootWidth / 2 - bubbleLeft - 9),
    Math.max(22, bubbleWidth - 34),
  );
  const panelGap = viewportW <= 760 ? 14 : 16;
  const panelAvailable = panelVertical === "below"
    ? viewportH - (anchorTop + rootHeight) - panelGap - 12
    : anchorTop - panelGap - 12;
  const panelMaxHeight = Math.max(160, Math.min(460, Math.round(viewportH * 0.56), panelAvailable));

  return (
    <div
      className={`magie-mascot${dragging ? " is-dragging" : ""} ${panelSide === "left" ? "magie-mascot--panel-left" : ""} ${panelVertical === "below" ? "magie-mascot--panel-below" : ""}`}
      ref={rootRef}
      style={pos ? { left: pos.left, top: pos.top, right: "auto", bottom: "auto" } : undefined}
    >
      {bubbleVisible && !open && (
        <div
          className="magie-mascot__bubble"
          role="status"
          style={{
            left: bubbleOffset,
            width: bubbleWidth,
            right: "auto",
            maxWidth: viewportW - margin * 2,
            ["--magie-mascot-tail-left" as string]: `${bubbleTailLeft}px`,
          }}
        >
          <button
            type="button"
            className="magie-mascot__bubble-close"
            aria-label={m.mascotDismiss}
            onClick={() => {
              setBubbleVisible(false);
              setBubbleDismissed(true);
            }}
          >
            ×
          </button>
          <button type="button" className="magie-mascot__bubble-body" onClick={openChat}>
            <span className="magie-mascot__bubble-name">{m.mascotName}</span>
            <span className="magie-mascot__bubble-text">{m.mascotBubble}</span>
          </button>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        className={`magie-mascot__trigger${open ? " is-open" : ""}`}
        aria-label={open ? m.mascotClose : m.mascotOpen}
        aria-expanded={open}
        aria-controls={panelId}
        onPointerDown={onTriggerPointerDown}
        onPointerMove={onTriggerPointerMove}
        onPointerUp={onTriggerPointerUp}
        onPointerCancel={onTriggerPointerUp}
        onClick={() => {
          if (dragging) return;
          return open ? closeChat() : openChat();
        }}
      >
        <MascotFigure className="magie-mascot__figure--trigger" />
        <span className="magie-mascot__trigger-dot" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          ref={panelRef}
          className="magie-mascot__panel"
          role="dialog"
          aria-label={m.mascotRole}
          tabIndex={-1}
          style={{ left: panelOffset, right: "auto", width: actualPanelWidth, maxWidth: `calc(100vw - ${margin * 2}px)`, maxHeight: panelMaxHeight }}
        >
          <div className="magie-mascot__header">
            <span className="magie-mascot__avatar" aria-hidden="true"><MascotFigure className="magie-mascot__figure--avatar" /></span>
            <div className="magie-mascot__header-copy">
              <strong>{m.mascotName}</strong>
              <span><span className="magie-mascot__online-dot" aria-hidden="true" />{m.mascotOnline}</span>
            </div>
            <button type="button" className="magie-mascot__close" aria-label={m.mascotClose} onClick={closeChat}>
              ×
            </button>
          </div>

          <div className="magie-mascot__messages">
            {(step === "services" || step === "more") && (
              <p className="magie-mascot__message">
                {step === "more" ? m.mascotServicePick : m.mascotBubble}
              </p>
            )}

            {(step === "services" || step === "more") && (
              <div className="magie-mascot__options" role="group" aria-label={step === "more" ? m.mascotServicePick : m.mascotServiceQuestion}>
                {(step === "services" ? visibleOptions : moreOptions).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="magie-mascot__option"
                    onClick={() => chooseService(option)}
                  >
                    {option.label}
                  </button>
                ))}
                {step === "services" && hasMore && (
                  <button type="button" className="magie-mascot__option magie-mascot__option--ghost" onClick={() => setStep("more")}>
                    {copy.allServices}
                  </button>
                )}
                <button type="button" className="magie-mascot__option magie-mascot__option--ghost" onClick={chooseOther}>
                  {m.mascotOtherService}
                </button>
              </div>
            )}

            {step === "more" && (
              <button type="button" className="magie-mascot__back magie-mascot__back--more" onClick={() => setStep("services")}>
                ← {m.mascotBack}
              </button>
            )}

            {step === "details" && (
              <div className="magie-mascot__details">
                <p className="magie-mascot__message magie-mascot__message--soft">
                  {otherMode ? m.mascotDetailsOther : m.mascotDetailsSelected}
                </p>
                {selected && !otherMode && (
                  <p className="magie-mascot__selected">
                    <span>{selected.label}</span>
                    <button type="button" onClick={() => { setStep("services"); setSelected(null); }}>
                      {m.mascotChangeService}
                    </button>
                  </p>
                )}
                <label className="magie-mascot__field">
                  <span>{m.mascotDetailsLabel} <small>({m.mascotOptional})</small></span>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(event) => setDetails(event.target.value)}
                    placeholder={m.mascotDetailsPlaceholder}
                  />
                </label>
                <p className="magie-mascot__note">{m.mascotReadyNote}</p>
                <div className="magie-mascot__actions">
                  <button type="button" className="magie-mascot__send" onClick={send} disabled={!available || (otherMode && !details.trim())}>
                    {m.mascotSendWhatsApp}
                  </button>
                  <button type="button" className="magie-mascot__back" onClick={() => { setStep("services"); setOtherMode(false); }}>
                    ← {m.mascotBack}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="magie-mascot__footer">
            {available ? (
              <a className="magie-mascot__direct" href={directUrl} target="_blank" rel="noopener noreferrer">
                {m.mascotDirectWhatsApp}
              </a>
            ) : (
              <Link className="magie-mascot__direct" href={contactHref} onClick={closeChat}>
                {m.mascotContact}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
