'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import AdminPasswordVisibility from './AdminPasswordVisibility'

export function UserEmailHelp() {
  const anchor = useRef<HTMLSpanElement>(null)
  const [field, setField] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const input = anchor.current?.closest('form')?.querySelector<HTMLInputElement>(
      '.auth-fields input[name="email"], .create-first-user input[name="email"]',
    )
    if (!input) return

    const field = input.closest<HTMLElement>('.field-type')
    if (!field) return

    setField(field)
    const previous = input.getAttribute('aria-describedby')
    input.setAttribute('aria-describedby', [previous, 'magie-user-email-help'].filter(Boolean).join(' '))

    return () => {
      if (previous) input.setAttribute('aria-describedby', previous)
      else input.removeAttribute('aria-describedby')
    }
  }, [])

  return (
    <>
      <span hidden ref={anchor} />
      <AdminPasswordVisibility userForm />
      {field && createPortal(
        <div className="field-description" id="magie-user-email-help">
          Usaremos este correo para recuperar tu contraseña. Introduce una dirección a la que tengas acceso.
        </div>,
        field,
      )}
    </>
  )
}
