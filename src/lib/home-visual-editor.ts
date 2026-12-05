import type {Page} from '@/payload-types'
const fields=new Set(['headline','intro','purposeEyebrow','purposeTitle','purposeIntro','missionTitle','missionText','visionTitle','visionText','compareEyebrow','compareTitle','compareIntro','compareBeforeLabel','compareAfterLabel','serviceTitle','sectorsTitle','sectorsIntro','whyEyebrow','whyTitle','whyText','projectText','testimonialsTitle','testimonialsIntro','processEyebrow','processTitle','coverageTitle','coverageIntro','guaranteeTitle','guaranteeText'])
const arrays:Record<string,string[]>={pillars:['title','text'],qualities:['title','text'],steps:['title','text'],sectors:['tag','title','description'],compareItems:['tag','title','description'],testimonials:['name','role','location','text'],cantons:['label'],quoteServices:['label']}
export function isNativeHomePath(path:unknown,page:Pick<Page,'home'>):path is string {
  if (typeof path!=='string') return false
  const parts=path.split('.')
  if (parts[0]!=='home' || parts[1]!=='0' || !page.home?.[0]) return false
  if (parts.length===3) return fields.has(parts[2])
  if (parts.length!==5 || !/^(0|[1-9]\d*)$/.test(parts[3]) || !Object.hasOwn(arrays,parts[2]) || !arrays[parts[2]].includes(parts[4])) return false
  const rows=page.home[0][parts[2] as keyof NonNullable<Page['home']>[number]]
  return Array.isArray(rows) && Number(parts[3])<rows.length
}
