import assert from 'node:assert/strict'
import {contactMessages} from '../src/i18n/contact-messages'
import {contactEditableFields, getContactCopy, isEditableContactPath} from '../src/lib/contact-content'
import {extraEditorial} from '../scripts/extra-page-editorial'

for (const field of contactEditableFields) {
  assert.equal(isEditableContactPath(`contact.${field}`), true, field)
}
for (const path of [
  'title', 'contact', 'contact.submissionChannel', 'contact.showSocial',
  'contact.messagePrefix', 'contact.showVisit', 'contact.showMap', 'company.whatsapp', 'contact.__proto__',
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

const faqPage = {contact: {submissionChannel: 'whatsapp' as const, faqs: [{question: 'Pregunta', answer: 'Primera línea\nSegunda línea'}]}}
assert.equal(isEditableContactPath('contact.faqs.0.question', faqPage), true)
assert.equal(isEditableContactPath('contact.faqs.0.answer', faqPage), true)
for (const path of ['contact.faqs.1.answer', 'contact.faqs.-1.question', 'contact.faqs.00.answer', 'contact.faqs.0.id', 'contact.faqs.0.__proto__', 'contact.faqs.0.answer.extra']) {
  assert.equal(isEditableContactPath(path, faqPage), false, path)
}
assert.equal(isEditableContactPath('contact.faqs.0.answer'), false)
assert.deepEqual(extraEditorial({contact:{showFaq:false,faqTitle:'Dudas',faqs:[{id:'local-only',question:'Pregunta',answer:'Primera línea\nSegunda línea',image:42}]}}).contact,
  {showFaq:false,faqTitle:'Dudas',faqs:[{question:'Pregunta',answer:'Primera línea\nSegunda línea'}]})
assert.deepEqual(extraEditorial({contact:{faqs:[]}}).contact?.faqs, [])
assert.deepEqual(extraEditorial({contact:{showVisit:false,showMap:true,visitTitle:'Visitamos tu espacio',visitStepQuote:'Tu propuesta',mapTitle:'Nuestra ubicación'}}).contact,
  {showVisit:false,showMap:true,visitTitle:'Visitamos tu espacio',visitStepQuote:'Tu propuesta',mapTitle:'Nuestra ubicación'})
