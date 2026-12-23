import { createElement } from 'react'
import InlineVisualText, {type VisualTextTag} from '@/components/visual-editor/InlineVisualText'
import {isEditableContactPath} from '@/lib/contact-content'
import type {Page} from '@/payload-types'

export type ContactVisualControls = {
  editable: boolean;
  onChange: (path: string, value: string) => void;
  page?: Pick<Page, 'contact'>;
}

export default function ContactText({field, value, label, as = 'span', className, id, controls,reveal}: {
  field: string; value: string; label: string; as?: VisualTextTag; className?: string; id?: string;
  controls?: ContactVisualControls;
  reveal?: 'after-title';
}) {
  const textClass = ['contact-text',className].filter(Boolean).join(' ')
  return controls && isEditableContactPath(`contact.${field}`, controls.page)
    ? <InlineVisualText path={`contact.${field}`} {...{value,label,as,id}} className={textClass} editable={controls.editable} onChange={controls.onChange} />
    : createElement(as,{className:textClass,id,'data-site-reveal':controls?undefined:reveal},value)
}
