/** Construye el enlace público de WhatsApp. No envía mensajes ni confirma una cotización. */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) throw new Error('WhatsApp no configurado')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

type InquiryCopy = {
  quoteMessage: string
  quoteService: string
}

export function buildInquiryMessage(
  service: string | null | undefined,
  details: string | null | undefined,
  copy: InquiryCopy,
): string {
  const cleanService = service?.trim()
  const cleanDetails = details?.trim()
  const base = cleanService ? `${copy.quoteService} ${cleanService}` : copy.quoteMessage
  return cleanDetails ? `${base}\n\n${cleanDetails}` : base
}
