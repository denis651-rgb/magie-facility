import type {Page} from '@/payload-types'

const textFields = new Set([
  'bannerTitle', 'bannerSubtitle', 'introTitle', 'introText', 'buttonLabel',
  'valuesTitle', 'purposeTitle', 'missionTitle', 'mission', 'visionTitle', 'vision',
  'statsTitle', 'experienceValue', 'experienceLabel', 'citiesValue', 'citiesLabel',
  'trainedStaffValue', 'trainedStaffLabel',
])
export const aboutMultilineFields = new Set(['bannerSubtitle', 'introText', 'purposeTitle', 'mission', 'vision'])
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
