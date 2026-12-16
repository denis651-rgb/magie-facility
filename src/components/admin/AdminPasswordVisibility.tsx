"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function PasswordVisibilityToggle({ input, label }: { input: HTMLInputElement; label: string }) {
  const [visible, setVisible] = useState(false);
  const action = `${visible ? "Ocultar" : "Mostrar"} ${label}`;
  const Icon = visible ? EyeOff : Eye;

  return (
    <button
      aria-controls={input.id || undefined}
      aria-label={action}
      className="magie-login-password-toggle"
      onClick={() => {
        input.type = visible ? "password" : "text";
        setVisible(!visible);
      }}
      onMouseDown={(event) => event.preventDefault()}
      title={action}
      type="button"
    >
      <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
    </button>
  );
}

export default function AdminPasswordVisibility({ reset = false }: { reset?: boolean }) {
  const [inputs, setInputs] = useState<HTMLInputElement[]>([]);

  useEffect(() => {
    const selector = reset ? ".reset-password__wrap form" : ".login__form";
    const fields = Array.from(document.querySelector(selector)?.querySelectorAll<HTMLInputElement>("input[type='password']") ?? []);
    setInputs(fields);
    return () => fields.forEach((input) => { input.type = "password"; });
  }, [reset]);

  return inputs.map((input) => {
    const field = input.closest(".field-type");
    if (!field) return null;
    const label = reset
      ? input.name === "confirm-password" ? "confirmación de contraseña" : "nueva contraseña"
      : "contraseña";
    return createPortal(<PasswordVisibilityToggle input={input} label={label} />, field, input.id || input.name);
  });
}
