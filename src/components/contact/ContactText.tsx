import { createElement } from 'react'
import InlineVisualText, {type VisualTextTag} from '@/components/visual-editor/InlineVisualText'
import {contactEditableFields} from '@/lib/contact-content'

export type ContactVisualControls = {
  editable: boolean;
  onChange: (path: string, value: string) => void;
}

export default function ContactText({field, value, label, as = 'span', className, id, controls}: {
  field: string; value: string; label: string; as?: VisualTextTag; className?: string; id?: string;
  controls?: ContactVisualControls;
}) {
  const textClass = ['contact-text',className].filter(Boolean).join(' ')
  return controls && contactEditableFields.has(field)
    ? <InlineVisualText path={`contact.${field}`} {...{value,label,as,id}} className={textClass} editable={controls.editable} onChange={controls.onChange} />
    : createElement(as,{className:textClass,id},value)
}
