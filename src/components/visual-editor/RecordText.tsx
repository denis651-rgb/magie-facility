import { createElement } from 'react'
import InlineVisualText, { type VisualTextTag } from './InlineVisualText'
import './record-text.css'

export type RecordControls = {
  editable: boolean
  change: (path: string, value: string) => void
  field: (path: string) => void
}
export function RecordFieldButton({
  path,
  label,
  controls,
}: {
  path: string
  label: string
  controls?: RecordControls
}) {
  return controls?.editable ? (
    <button
      type="button"
      className="record-edit-control"
      onClick={() => controls.field(path)}
    >
      {label}
    </button>
  ) : null
}
export default function RecordText({
  path,
  value,
  label,
  as = 'span',
  className,
  controls,
}: {
  path: string
  value?: string | null
  label: string
  as?: VisualTextTag
  className?: string
  controls?: RecordControls
}) {
  const props = {
    path,
    value: value || '',
    label,
    as,
    className: ['record-text', className].filter(Boolean).join(' '),
  }
  return controls?.editable ? (
    <InlineVisualText
      {...props}
      editable
      onChange={controls.change}
      multiline
    />
  ) : (
    createElement(as, { className: props.className }, value || '')
  )
}
