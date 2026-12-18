"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { firstUserPasswordRequirements } from "@/lib/admin-password";

function PasswordVisibilityToggle({ input, label }: { input: HTMLInputElement; label: string }) {
  const [visible, setVisible] = useState(false);
  const action = `${visible ? "Ocultar" : "Mostrar"} ${label}`;
  const Icon = visible ? EyeOff : Eye;

  useLayoutEffect(() => {
    const type = visible ? "text" : "password";
    const syncType = () => {
      if (input.type !== type) input.type = type;
    };

    // Payload reassigns the input type when its controlled value changes.
    syncType();
    const observer = new MutationObserver(syncType);
    observer.observe(input, { attributes: true, attributeFilter: ["type"] });
    return () => observer.disconnect();
  }, [input, visible]);

  return (
    <button
      aria-controls={input.id || undefined}
      aria-label={action}
      aria-pressed={visible}
      className="magie-login-password-toggle"
      onClick={() => setVisible((previous) => !previous)}
      onMouseDown={(event) => event.preventDefault()}
      title={action}
      type="button"
    >
      <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
    </button>
  );
}

export default function AdminPasswordVisibility({ reset = false, userForm = false }: {
  reset?: boolean;
  userForm?: boolean;
}) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [inputs, setInputs] = useState<HTMLInputElement[]>([]);

  useEffect(() => {
    const selector = reset ? ".reset-password__wrap form" : ".login__form";
    const container = userForm
      ? anchor.current?.closest("form")?.querySelector(".auth-fields") ?? anchor.current?.closest(".create-first-user form")
      : document.querySelector(selector);
    if (!container) return;

    const findInputs = () => Array.from(container.querySelectorAll<HTMLInputElement>(
      "input[name='password'], input[name='confirm-password']",
    ));
    const syncInputs = () => {
      const fields = findInputs();
      setInputs((previous) => (
        previous.length === fields.length && previous.every((input, index) => input === fields[index])
          ? previous
          : fields
      ));
    };

    const initialFields = findInputs();
    setInputs(initialFields);
    const observer = new MutationObserver(syncInputs);
    observer.observe(container, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      findInputs().forEach((input) => { input.type = "password"; });
    };
  }, [reset, userForm]);

  const controls = inputs.map((input) => {
    const field = input.closest(userForm ? ".field-type__wrap" : ".field-type");
    if (!field) return null;
    const label = reset || userForm
      ? input.name === "confirm-password" ? "confirmación de contraseña" : "nueva contraseña"
      : "contraseña";
    return createPortal(<PasswordVisibilityToggle input={input} label={label} />, field, input.id || input.name);
  });

  const passwordField = userForm
    ? inputs.find((input) => input.name === "password")?.closest(".auth-fields .field-type")
    : null;

  return userForm ? (
    <>
      <span hidden ref={anchor} />
      {controls}
      {passwordField && createPortal(
        <div className="field-description">{firstUserPasswordRequirements}</div>,
        passwordField,
      )}
    </>
  ) : controls;
}
