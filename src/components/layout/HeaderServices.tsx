"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import type { PublicServiceGroup } from "@/lib/public-services";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

function usesDesktopHover(pointerType: string) {
  return pointerType === "mouse" && window.matchMedia("(min-width: 1281px)").matches;
}

export default function HeaderServices({
  categories,
  label,
  allLabel,
  href,
  current,
  onNavigate,
}: {
  categories: PublicServiceGroup[];
  label: string;
  allLabel: string;
  href: string;
  current: boolean;
  onNavigate: () => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState<number | null>(null);

  function close() {
    setOpen(false);
    setCategoryId(null);
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function navigate() {
    close();
    onNavigate();
  }

  return (
    <div
      ref={root}
      className="header-services"
      onPointerEnter={(event) => {
        if (usesDesktopHover(event.pointerType)) setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (usesDesktopHover(event.pointerType) && !event.currentTarget.querySelector(":focus-visible")) close();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        close();
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        className="header-services__trigger"
        type="button"
        data-current={current}
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          const pointer = event.nativeEvent;
          if (open && !(pointer instanceof PointerEvent && usesDesktopHover(pointer.pointerType))) close();
          else setOpen(true);
        }}
      >
        {label} <SiteIcon name="chevron-down" />
      </button>
      <div className="header-services__dropdown" id={id} hidden={!open}>
        <ul className="header-services__categories">
          {categories.map((category) => {
            const expanded = categoryId === category.id && category.services.length > 0;
            const panelId = `${id}-${category.id}`;
            return (
              <li key={category.id}>
                {category.services.length ? (
                  <>
                    <button
                      className="header-services__category"
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onPointerEnter={(event) => {
                        if (usesDesktopHover(event.pointerType)) setCategoryId(category.id);
                      }}
                      onClick={(event) => {
                        const pointer = event.nativeEvent;
                        const desktopHover = pointer instanceof PointerEvent && usesDesktopHover(pointer.pointerType);
                        setCategoryId(expanded && !desktopHover ? null : category.id);
                      }}
                    >
                      {category.name} <SiteIcon name="chevron-down" />
                    </button>
                    <ul className="header-services__links" id={panelId} hidden={!expanded}>
                      {category.services.map((service) => (
                        <li key={service.id}>
                          <Link href={service.href} prefetch={false} onClick={navigate}>
                            {service.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <span
                    className="header-services__category"
                    onPointerEnter={(event) => {
                      if (usesDesktopHover(event.pointerType)) setCategoryId(null);
                    }}
                  >
                    {category.name}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <Link className="header-services__all" href={href} onClick={navigate}>
          {allLabel}
        </Link>
      </div>
    </div>
  );
}
