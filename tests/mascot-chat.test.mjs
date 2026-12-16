import assert from 'node:assert/strict'
import test from 'node:test'
import { buildInquiryMessage, buildWhatsAppUrl } from '../src/lib/whatsapp.ts'
import { publicMessages } from '../src/i18n/public-messages.ts'

test('compone la consulta con el servicio y los detalles en los cuatro idiomas', () => {
  for (const copy of Object.values(publicMessages)) {
    assert.equal(
      buildInquiryMessage('Limpieza de oficinas.', '', copy),
      `${copy.quoteService} Limpieza de oficinas.`,
    )
    const withDetails = buildInquiryMessage(
      'Limpieza de oficinas.',
      '  Piso de 200 m²\nDos veces por semana  ',
      copy,
    )
    assert.equal(
      withDetails,
      `${copy.quoteService} Limpieza de oficinas.\n\nPiso de 200 m²\nDos veces por semana`,
    )
  }
})

test('usa el mensaje general si no hay servicio y prepara la URL de WhatsApp', () => {
  const copy = publicMessages.es
  assert.equal(buildInquiryMessage(null, '  ', copy), copy.quoteMessage)
  assert.equal(
    buildInquiryMessage(undefined, 'Necesito limpieza', copy),
    `${copy.quoteMessage}\n\nNecesito limpieza`,
  )
  assert.equal(
    buildInquiryMessage('   ', 'Solo detalle', copy),
    `${copy.quoteMessage}\n\nSolo detalle`,
  )
  const url = new URL(
    buildWhatsAppUrl('+41 79 123 45 67', 'Hola, limpieza & cristales\n\nPiso 2'),
  )
  assert.equal(url.origin, 'https://wa.me')
  assert.equal(url.pathname, '/41791234567')
  assert.equal(url.searchParams.get('text'), 'Hola, limpieza & cristales\n\nPiso 2')
})
