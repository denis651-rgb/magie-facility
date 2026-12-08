'use client'

import { createElement, useEffect, useRef } from 'react'

export type VisualTextTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'

function editableText(node: HTMLElement | null): string {
  if (!node) return ''
  // innerText preserves browser line breaks, but also applies CSS uppercase.
  // Read the typed case without changing the displayed styling or stored text.
  const transform = node.style.getPropertyValue('text-transform')
  const priority = node.style.getPropertyPriority('text-transform')
  node.style.setProperty('text-transform', 'none', 'important')
  try { return node.innerText.replace(/\u00a0/g, ' ') }
  finally {
    if (transform) node.style.setProperty('text-transform', transform, priority)
    else node.style.removeProperty('text-transform')
  }
}

export default function InlineVisualText({
  path, value: rawValue, label, as, className, id, editable, multiline, emptyFallback, onChange,
}: {
  path: string; value: string; label: string; as: VisualTextTag; className?: string; id?: string;
  editable: boolean; multiline?: boolean; onChange: (path: string, value: string) => void;
  emptyFallback?:string;
}) {
  const value = typeof rawValue === 'string' ? rawValue : ''
  const element = useRef<HTMLElement | null>(null)
  const initial = useRef(value)
  const beforeEdit = useRef(value)
  const allowNewlines = multiline ?? as === 'p'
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
    'aria-multiline': editable ? allowNewlines : undefined,
    'data-visual-field': editable ? path : undefined,
    'data-placeholder': `Escribe: ${label.toLowerCase()}`,
    spellCheck: editable,
    onFocus: () => { beforeEdit.current = editableText(element.current) },
    onInput: () => onChange(path, editableText(element.current)),
    onBlur: () => {
      const node = element.current
      if (node) onChange(path, editableText(node))
      if(node && !editableText(node) && emptyFallback) node.textContent=emptyFallback
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === 'Enter' && !allowNewlines) { event.preventDefault(); element.current?.blur() }
      if (event.key === 'Escape') {
        event.preventDefault()
        if (element.current) element.current.textContent = beforeEdit.current
        onChange(path, beforeEdit.current)
        element.current?.blur()
      }
    },
  }, initial.current)
}
