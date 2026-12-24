import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Page } from '../src/payload-types'
import { contactMessages } from '../src/i18n/contact-messages'
import { contactVisitMessages } from '../src/i18n/contact-visit-messages'
import ContactPageView, { type ContactCompany } from '../src/components/contact/ContactPageView'

// Contract test of the rendered public view: the switches are independent,
// hiding the map cannot expose the office address, and hiding either block keeps contact available.
const company: ContactCompany = {
  tradeName: 'MAGIE Facility Service C&D', phone: '+41 79 000 00 00',
  email: 'contacto@example.org', address: 'Dirección de prueba 90', city: 'Bern',
  googleMapsQuery: '46.9,7.4', googleMapsResolvedUrl: 'https://www.google.com/maps?q=46.9,7.4',
  googleMapsAddressMode: 'map-only',
}
function render(contact: Partial<NonNullable<Page['contact']>> | undefined, business = company, locale: 'es' | 'de' | 'fr' | 'it' = 'es') {
  return renderToStaticMarkup(<ContactPageView
    page={{id: 4, title: 'Contacto', pageDesign: 'contact', contact} as Page}
    company={business} locale={locale} />)
}
for (const showVisit of [true, false]) for (const showMap of [true, false]) {
  const html = render({showVisit, showMap})
  assert.equal(html.includes('class="contact-visit"'), showVisit)
  assert.equal(html.includes('class="contact-map-card"'), showMap)
  assert.ok(html.includes(company.phone!))
  assert.ok(html.includes(company.email!))
  assert.equal(html.includes(company.address!), false, 'El modo de dirección es independiente del mapa')
}
assert.equal(render({showMap: true}, {...company, googleMapsQuery: null, address: ''}).includes('class="contact-map-card"'), false)
assert.ok(render({showMap: true}, {...company, googleMapsAddressMode: 'address'}).includes(company.address!))
assert.equal(render({showMap: false}, {...company, googleMapsAddressMode: 'address'}).includes(company.address!), false)
assert.ok(render(undefined).includes('class="contact-visit"'))
assert.equal(render(undefined).includes('class="contact-map-card"'), false)
for (const locale of ['es','de','fr','it'] as const) {
  const html = render({showVisit: true}, company, locale)
  for (const key of ['visitTitle','visitDescription'] as const)
    assert.ok(html.includes(contactMessages[locale][key]), `${locale}: ${key}`)
  const scene = contactVisitMessages[locale]
  for (const message of [...scene.messages, scene.arrival])
    assert.ok(html.includes(message), `${locale}: ${message}`)
}
const custom = render({showVisit: true, visitTitle: 'Visita adaptada', visitDescription: 'Primera línea\nSegunda línea'})
assert.ok(custom.includes('Visita adaptada'))
assert.ok(custom.includes('Primera línea\nSegunda línea'))
console.log('PASS: visita y mapa independientes, contactos conservados, dirección separada y textos en cuatro idiomas.')
