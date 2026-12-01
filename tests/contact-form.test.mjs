import assert from 'node:assert/strict'
import test from 'node:test'
import { buildContactRequest, validateContact, validContactDestination } from '../src/lib/contact-form.ts'

const values = { firstName: ' Ana ', lastName: 'Pérez', city: 'San José de Chiquitos', subject: 'Oficina & cristales?', message: 'Planta 1\nHorario: mañana' }
const labels = { firstNameLabel: 'Nombre', lastNameLabel: 'Apellido', cityLabel: 'Ciudad', subjectLabel: 'Asunto', messageLabel: 'Mensaje', messagePrefix: 'Hola' }

test('acepta ciudades libres y mensaje opcional, exige los cuatro datos principales', () => {
  assert.deepEqual(validateContact(values), {})
  assert.deepEqual(validateContact({ ...values, message: '' }), {})
  assert.equal(validateContact({ ...values, city: '  ' }).city, 'required')
  assert.equal(validateContact({ ...values, subject: 'a'.repeat(181) }).subject, 'tooLong')
  assert.equal(validateContact({ ...values, firstName: 'Ana\nOtra línea' }).firstName, 'control')
})

test('prepara WhatsApp con acentos, saltos y caracteres especiales sin enviar nada', () => {
  const url = new URL(buildContactRequest(values, 'whatsapp', '+41 79 123 45 67', labels))
  assert.equal(url.origin, 'https://wa.me')
  assert.equal(url.pathname, '/41791234567')
  assert.match(url.searchParams.get('text'), /Nombre: Ana\nApellido: Pérez/)
  assert.ok(url.searchParams.get('text').includes(values.city))
  assert.ok(url.searchParams.get('text').includes(values.subject))
  assert.ok(url.searchParams.get('text').includes(values.message))
})

test('prepara correo, rechaza destinatarios vacíos y datos inválidos', () => {
  const url = new URL(buildContactRequest(values, 'email', 'contact@example.com', labels))
  assert.equal(url.protocol, 'mailto:')
  assert.equal(url.searchParams.get('subject'), values.subject)
  assert.ok(url.searchParams.get('body').includes(values.message))
  assert.equal(validContactDestination('email', 'contact@example.com\r\nBcc:other@example.com'), false)
  assert.equal(validContactDestination('whatsapp', ''), false)
  assert.throws(() => buildContactRequest(values, 'whatsapp', '', labels))
  assert.throws(() => buildContactRequest({ ...values, lastName: '' }, 'email', 'contact@example.com', labels))
})
