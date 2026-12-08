"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function AdminPasswordVisibility() {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const field = document.querySelector<HTMLInputElement>(".login__form input[type='password']");
    setInput(field);
    return () => {
      if (field) field.type = "password";
    };
  }, []);

  const field = input?.closest(".field-type");
  if (!input || !field) return null;

  const label = visible ? "Ocultar contraseña" : "Mostrar contraseña";
  const Icon = visible ? EyeOff : Eye;

  return createPortal(
    <button
      aria-controls={input.id || undefined}
      aria-label={label}
      className="magie-login-password-toggle"
      onClick={() => {
        input.type = visible ? "password" : "text";
        setVisible(!visible);
      }}
      onMouseDown={(event) => event.preventDefault()}
      title={label}
      type="button"
    >
      <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
    </button>,
    field,
  );
}
