"use client";

import { useEffect, useState } from "react";

const storageKey = "magie-login-lock";
type LoginLock = { email: string; expiresAt: number };

export default function AdminLoginLockCountdown() {
  const [lock, setLock] = useState<LoginLock | null>(null);
  const [email, setEmail] = useState("");
  const [now, setNow] = useState(0);

  useEffect(() => {
    const form = document.querySelector<HTMLFormElement>(".login__form");
    if (!form) return;
    const emailInput = form.querySelector<HTMLInputElement>('input[name="email"]');
    const readEmail = () => emailInput?.value.trim().toLowerCase() ?? "";
    const updateEmail = () => setEmail(readEmail());
    updateEmail();
    form.addEventListener("input", updateEmail);

    let savedLock: LoginLock | null = null;
    const saveLock = (value: LoginLock | null) => {
      savedLock = value;
      setLock(value);
      setNow(Date.now());
      try {
        if (value) sessionStorage.setItem(storageKey, JSON.stringify(value));
        else sessionStorage.removeItem(storageKey);
      } catch { /* The countdown still works without browser storage. */ }
    };

    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null") as LoginLock | null;
      if (saved && typeof saved.email === "string" && saved.expiresAt > Date.now()) saveLock(saved);
      else saveLock(null);
    } catch { saveLock(null); }

    const originalFetch = window.fetch;
    let mounted = true;
    const loginFetch: typeof window.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input.toString(), location.href);
      const method = init?.method ?? (input instanceof Request ? input.method : "GET");
      if (url.origin !== location.origin || url.pathname !== "/api/users/login" || method.toUpperCase() !== "POST") {
        return originalFetch.call(window, input, init);
      }
      const submittedEmail = readEmail();
      const response = await originalFetch.call(window, input, init);
      if (mounted) {
        if (response.status === 401) {
          const data = await response.clone().json().catch(() => null);
          if (mounted && typeof data?.lockRemainingMs === "number" && data.lockRemainingMs > 0) {
            saveLock({ email: submittedEmail, expiresAt: Date.now() + data.lockRemainingMs });
          } else if (mounted && savedLock?.email === submittedEmail) saveLock(null);
        } else if (response.ok) saveLock(null);
      }
      return response;
    };
    window.fetch = loginFetch;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      mounted = false;
      form.removeEventListener("input", updateEmail);
      if (window.fetch === loginFetch) window.fetch = originalFetch;
      window.clearInterval(timer);
    };
  }, []);

  const seconds = lock ? Math.max(0, Math.ceil((lock.expiresAt - now) / 1000)) : 0;
  if (!lock || !seconds || (email && email !== lock.email)) return null;
  const countdown = `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return (
    <div className="magie-login-lock" role="status" aria-live="off">
      <strong>Acceso temporalmente bloqueado.</strong>
      <span>Se restablecerá en <b className="magie-login-lock__time">{countdown}</b></span>
    </div>
  );
}
