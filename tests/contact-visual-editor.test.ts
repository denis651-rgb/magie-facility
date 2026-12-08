import assert from 'node:assert/strict'
import {contactMessages} from '../src/i18n/contact-messages'
import {contactEditableFields, getContactCopy, isEditableContactPath} from '../src/lib/contact-content'

for (const field of contactEditableFields) {
  assert.equal(isEditableContactPath(`contact.${field}`), true, field)
}
for (const path of [
  'title', 'contact', 'contact.submissionChannel', 'contact.showSocial',
  'contact.messagePrefix', 'company.whatsapp', 'contact.__proto__',
  'contact.title.extra', 'contact.constructor', '_status', null, {},
]) assert.equal(isEditableContactPath(path), false, String(path))

for (const locale of ['es', 'de', 'fr', 'it'] as const) {
  assert.deepEqual(getContactCopy(null, locale), contactMessages[locale])
  const copy = getContactCopy({
    intro: 'Primera línea\nSegunda línea', title: '  ', firstNamePlaceholder: 'Tu nombre de prueba',
  }, locale)
  assert.equal(copy.intro, 'Primera línea\nSegunda línea')
  assert.equal(copy.title, contactMessages[locale].title)
  assert.equal(copy.firstNamePlaceholder, 'Tu nombre de prueba')
  assert.equal(copy.cityLabel, contactMessages[locale].cityLabel)
}
console.log('PASS: campos de Contacto permitidos, configuración compartida protegida y textos por idioma con saltos de línea.')
