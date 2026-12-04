import type { Page } from '@/payload-types'

export const visualChannel = 'magie-why-editor-v1'
const textFields = new Set([
  'eyebrow', 'headline', 'intro', 'buttonLabel', 'benefitsTitle', 'benefitsIntro',
  'processTitle', 'processIntro', 'commitmentsTitle', 'commitmentsIntro', 'ctaTitle', 'ctaDescription',
])

// Only the fields displayed by this editor can be changed through its message bridge.
export function isEditableWhyPath(path: unknown, page: Pick<Page, 'whyChooseUs'>): path is string {
  if (typeof path !== 'string') return false
  const parts = path.split('.')
  if (parts[0] !== 'whyChooseUs') return false
  if (parts.length === 2) return textFields.has(parts[1])
  if (parts.length !== 4 || !/^(0|[1-9]\d*)$/.test(parts[2])) return false
  const index = Number(parts[2])
  const group = parts[1]
  if (group === 'benefits' || group === 'steps') {
    return index < (page.whyChooseUs?.[group]?.length ?? 0) && ['title', 'description'].includes(parts[3])
  }
  return group === 'commitments' && index < (page.whyChooseUs?.commitments?.length ?? 0) && parts[3] === 'text'
}
