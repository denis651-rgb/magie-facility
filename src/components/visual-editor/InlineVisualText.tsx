'use client'

import { createElement, useEffect, useRef } from 'react'

export type VisualTextTag = 'h1' | 'h2' | 'h3' | 'p' | 'span'

export default function InlineVisualText({
  path, value: rawValue, label, as, className, id, editable, onChange,
}: {
  path: string; value: string; label: string; as: VisualTextTag; className?: string; id?: string;
  editable: boolean; onChange: (path: string, value: string) => void;
}) {
  const value = typeof rawValue === 'string' ? rawValue : ''
  const element = useRef<HTMLElement | null>(null)
  const initial = useRef(value)
  const beforeEdit = useRef(value)
  useEffect(() => {
    const node = element.current
    // Preserve the caret and composition while the parent form echoes each keystroke.
    if (node && document.activeElement !== node && node.textContent !== value) node.textContent = value
  }, [value, editable])

  return createElement(as, {
    ref: (node: HTMLElement | null) => { element.current = node },
    id, className,
    contentEditable: editable ? 'plaintext-only' : undefined,
    suppressContentEditableWarning: true,
    role: editable ? 'textbox' : undefined,
    'aria-label': editable ? label : undefined,
    'aria-multiline': editable ? as === 'p' : undefined,
    'data-visual-field': editable ? path : undefined,
    'data-placeholder': `Escribe: ${label.toLowerCase()}`,
    spellCheck: editable,
    onFocus: () => { beforeEdit.current = element.current?.innerText || '' },
    onInput: () => onChange(path, (element.current?.innerText || '').replace(/\u00a0/g, ' ')),
    onBlur: () => {
      const node = element.current
      if (node) onChange(path, node.innerText.replace(/\u00a0/g, ' '))
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === 'Enter' && as !== 'p') { event.preventDefault(); element.current?.blur() }
      if (event.key === 'Escape') {
        event.preventDefault()
        if (element.current) element.current.textContent = beforeEdit.current
        onChange(path, beforeEdit.current)
        element.current?.blur()
      }
    },
  }, initial.current)
}
