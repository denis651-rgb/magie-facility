import type { Page } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { contactMessages, type ContactCopy } from '@/i18n/contact-messages'

// The public page and editor resolve the exact same saved texts and fallbacks.
export function getContactCopy(settings: Partial<NonNullable<Page['contact']>> | null | undefined, locale: Locale): ContactCopy {
  const defaults = contactMessages[locale]
  const copy = {...defaults} as ContactCopy
  for (const key of Object.keys(defaults) as (keyof ContactCopy)[]) {
    const value = settings?.[key as keyof NonNullable<Page['contact']>]
    if (typeof value === 'string' && value.trim()) copy[key] = value
  }
  return copy
}

export const contactEditableFields = new Set([
  'eyebrow', 'title', 'intro', 'sideTitle', 'sideDescription',
  'formTitle', 'formDescription', 'buttonLabel',
  'firstNameLabel', 'firstNamePlaceholder', 'lastNameLabel', 'lastNamePlaceholder',
  'cityLabel', 'cityPlaceholder', 'subjectLabel', 'subjectPlaceholder',
  'messageLabel', 'messagePlaceholder', 'socialEyebrow', 'socialTitle', 'socialDescription', 'faqTitle',
  'visitTitle', 'visitDescription', 'visitStepContact', 'visitStepReview', 'visitStepQuote', 'mapTitle',
])

export function isEditableContactPath(path: unknown, page?: Pick<Page, 'contact'>): path is string {
  if (typeof path !== 'string') return false
  const parts = path.split('.')
  if (parts.length === 2 && parts[0] === 'contact' && contactEditableFields.has(parts[1])) return true
  const row = /^contact\.faqs\.(0|[1-9]\d*)\.(question|answer)$/.exec(path)
  return Boolean(row && Array.isArray(page?.contact?.faqs) && Number(row[1]) < page.contact.faqs.length)
}
