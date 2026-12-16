export const servicesSectionCopyLabels = {
  heroDescription: 'Descripción de la portada',
  exploreLabel: 'Botón para explorar los servicios',
  categoryAction: 'Botón para explorar una categoría',
  resultsTitle: 'Título del listado de servicios',
  resultsIntro: 'Subtítulo del listado de servicios',
  quoteEyebrow: 'Etiqueta del bloque de cotización',
  quoteNote: 'Texto debajo del botón de cotización',
} as const

export function isServicesSectionCopyKey(key: string): boolean {
  return Object.hasOwn(servicesSectionCopyLabels, key)
}

export function cleanServicesSectionCopy(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] =>
      isServicesSectionCopyKey(entry[0]) && typeof entry[1] === 'string'),
  )
}
