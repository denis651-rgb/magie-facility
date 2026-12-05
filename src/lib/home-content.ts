import {homeCopy, type HomeCopy} from '@/components/home/copy'
import {publicMessages} from '@/i18n/public-messages'
import type {Locale} from '@/i18n/config'

const roots = new Set(['headline','intro','purpose','compare','quoteForm','sectorsTitle','sectorsIntro','sectors','serviceTitle','why','whyTitle','whyText','qualities','testimonialsTitle','testimonialsIntro','testimonials','coverageTitle','coverageIntro','cantons','guaranteeTitle','guaranteeText','process','processTitle','steps','projectText'])
const uiKeys = ['quoteShort','services','about','allServices','serviceRead','projects','completedProjects','projectsTitle'] as const
const allProjects:Record<Locale,string>={es:'Ver todos los trabajos',de:'Alle Referenzen ansehen',fr:'Voir toutes les réalisations',it:'Vedi tutti i lavori'}
export function homeTextEntries(locale:Locale): [string,string][] {
  const result:[string,string][]=[]
  function visit(value:unknown,path:string) {
    if (typeof value==='string') { result.push([path,value]); return }
    if (!value || typeof value!=='object') return
    for (const [key,child] of Object.entries(value)) {
      if (key==='id' || /(?:Src|Alt|Style)$/.test(key)) continue
      visit(child,path ? `${path}.${key}` : key)
    }
  }
  for (const [key,value] of Object.entries(homeCopy[locale])) if (roots.has(key)) visit(value,key)
  for (const key of uiKeys) result.push([`ui.${key}`,publicMessages[locale][key]])
  result.push(['ui.allProjects',allProjects[locale]])
  return result
}
const paths = new Set(homeTextEntries('es').map(([key])=>key))
export function isHomeTextPath(path:unknown): path is string {
  return typeof path==='string' && path.startsWith('homeContent.') && paths.has(path.slice(12))
}
export function cleanHomeContent(value:unknown): Record<string,string> {
  if (!value || typeof value!=='object' || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).filter(([key,text])=>paths.has(key) && typeof text==='string' && text.length<=12000))
}
export function getHomeCopy(locale:Locale,value:unknown):HomeCopy {
  const result = structuredClone(homeCopy[locale])
  const overrides=cleanHomeContent(value)
  for (const [path] of homeTextEntries(locale)) {
    if (path.startsWith('ui.') || !Object.hasOwn(overrides,path)) continue
    const parts=path.split('.')
    let target:Record<string,unknown>=result as unknown as Record<string,unknown>
    for (const part of parts.slice(0,-1)) target=target[part] as Record<string,unknown>
    target[parts.at(-1)!]=overrides[path]
  }
  return result
}
export function getHomeUI(locale:Locale,value:unknown) {
  const result={...publicMessages[locale],allProjects:allProjects[locale]}
  const overrides=cleanHomeContent(value)
  for (const key of uiKeys) if (Object.hasOwn(overrides,`ui.${key}`)) result[key]=overrides[`ui.${key}`]
  if(Object.hasOwn(overrides,'ui.allProjects'))result.allProjects=overrides['ui.allProjects']
  return result
}
