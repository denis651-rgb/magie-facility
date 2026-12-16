import type {Page} from '@/payload-types'

const textFields = new Set([
  'bannerTitle', 'bannerSubtitle', 'introTitle', 'introText', 'buttonLabel',
  'valuesTitle', 'purposeTitle', 'missionTitle', 'mission', 'visionTitle', 'vision',
  'statsTitle', 'experienceValue', 'experienceLabel', 'citiesValue', 'citiesLabel',
  'trainedStaffValue', 'trainedStaffLabel',
])
export const aboutSectionCopyLabels = {
  bannerTagline: 'Frase principal de portada',
  statsIntro: 'Introducción de las cifras',
  valuesIntro: 'Introducción de los valores',
  purposeEyebrow: 'Etiqueta de misión y visión',
  purposeIntro: 'Introducción de misión y visión',
  commitmentTitle: 'Título del compromiso',
  commitmentQuote: 'Frase del compromiso',
} as const
export function isAboutSectionCopyKey(key: string): boolean {
  return Object.hasOwn(aboutSectionCopyLabels, key)
}
export function cleanAboutSectionCopy(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] =>
      isAboutSectionCopyKey(entry[0]) && typeof entry[1] === 'string'),
  )
}
export const aboutMultilineFields = new Set([
  'bannerSubtitle', 'introText', 'purposeTitle', 'mission', 'vision', 'commitmentQuote',
  'statsIntro', 'valuesIntro', 'purposeIntro',
])
export const aboutImageLabels: Record<string, string> = {
  heroImage: 'Fotografía del banner',
  'about.firstImage': 'Primera fotografía',
  'about.secondImage': 'Segunda fotografía',
}
export function isAboutImagePath(path: unknown): path is string {
  return typeof path === 'string' && Object.hasOwn(aboutImageLabels, path)
}
export function isEditableAboutPath(path: unknown, page: Pick<Page, 'about'>): path is string {
  if (typeof path !== 'string') return false
  const parts = path.split('.')
  if (parts[0] !== 'about') return false
  if (parts.length === 2) return textFields.has(parts[1])
  return parts.length === 4 && parts[1] === 'values' && /^(0|[1-9]\d*)$/.test(parts[2])
    && Number(parts[2]) < (page.about?.values?.length ?? 0) && parts[3] === 'label'
}
