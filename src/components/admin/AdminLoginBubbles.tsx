"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { firstUserPasswordRequirements, resetPasswordRequirements } from "@/lib/admin-password";
import AdminPasswordVisibility from "./AdminPasswordVisibility";

const tracks = [
  "M 1586 311 C 1270 287 1130 456 975 581 C 834 690 703 710 520 701 C 282 690 109 572 -50 500",
  "M 1586 507 C 1280 465 1140 590 934 668 C 720 748 564 764 354 764 C 168 764 52 600 -50 489",
  "M 1586 552 C 1360 522 1150 651 946 779 C 797 871 645 923 483 875 C 280 817 202 660 -50 523",
];

const bubbles = [
  { track: 0, radius: 18, seconds: 24, delay: 3 },
  { track: 0, radius: 12, seconds: 27, delay: 14 },
  { track: 0, radius: 21, seconds: 31, delay: 23 },
  { track: 1, radius: 12, seconds: 22, delay: 7 },
  { track: 1, radius: 19, seconds: 27, delay: 19 },
  { track: 1, radius: 10, seconds: 21, delay: 15 },
  { track: 2, radius: 22, seconds: 30, delay: 18 },
  { track: 2, radius: 12, seconds: 25, delay: 22 },
];

function Bubble({ track, radius, seconds, delay }: (typeof bubbles)[number]) {
  const motion = useRef<SVGAnimateMotionElement>(null);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    const animation = motion.current;
    const respawn = () => setPopped(false);
    animation?.addEventListener("repeatEvent", respawn);
    return () => animation?.removeEventListener("repeatEvent", respawn);
  }, []);

  return (
    <g className="magie-login-bubble" data-popped={popped}>
      <animateMotion
        ref={motion}
        path={tracks[track]}
        dur={`${seconds}s`}
        begin={`-${delay}s`}
        repeatCount="indefinite"
      />
      <circle
        className="magie-login-bubble__target"
        r={radius + 12}
        onPointerDown={() => setPopped(true)}
      />
      <circle className="magie-login-bubble__body" r={radius} />
      {popped && (
        <g className="magie-login-bubble__burst">
          <circle r={radius} />
          <path d={`M ${-radius * 1.5} 0 h 4 M ${radius * 1.5} 0 h 4 M 0 ${-radius * 1.5} v 4 M 0 ${radius * 1.5} v 4`} />
        </g>
      )}
    </g>
  );
}

export default function AdminLoginBubbles({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [surface, setSurface] = useState<Element | null>(null);

  useEffect(() => {
    setSurface(document.querySelector(".template-minimal:is(.login, .forgot-password, :has(.reset-password__wrap, .create-first-user))"));
  }, [pathname]);
  const resetHeader = surface?.querySelector(".reset-password__wrap:has(form) .form-header");
  const firstUserForm = surface?.querySelector(".create-first-user form");

  return (
    <>
      {children}
      {resetHeader && createPortal(<p>{resetPasswordRequirements}</p>, resetHeader)}
      {resetHeader && <AdminPasswordVisibility key={pathname} reset />}
      {firstUserForm && createPortal(
        <p className="magie-first-user-password-help">{firstUserPasswordRequirements}</p>,
        firstUserForm,
      )}
      {surface && createPortal(
        <svg className="magie-login-bubbles" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="magie-login-bubble-fill" cx="31%" cy="25%" r="76%">
              <stop offset="0%" stopColor="#d5fff9" stopOpacity=".88" />
              <stop offset="27%" stopColor="#74f6e7" stopOpacity=".2" />
              <stop offset="65%" stopColor="#007b79" stopOpacity=".06" />
              <stop offset="100%" stopColor="#9dfff1" stopOpacity=".54" />
            </radialGradient>
          </defs>
          {bubbles.map((bubble) => <Bubble key={bubble.delay} {...bubble} />)}
        </svg>,
        surface,
      )}
    </>
  );
}
