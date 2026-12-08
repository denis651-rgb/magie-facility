'use client'
import {useField,useLocale} from '@payloadcms/ui'
import type {JSONFieldClientComponent} from 'payload'
import {homeTextEntries,cleanHomeContent} from '@/lib/home-content'
import type {Locale} from '@/i18n/config'
import '@/components/visual-editor/content-visual-frame.css'
const sectionNames:Record<string,string>={headline:'Portada',intro:'Presentación',purpose:'Misión, visión y pilares',compare:'Antes y después',quoteForm:'Formulario de presupuesto',sectors:'Sectores',qualities:'Razones para elegirnos',testimonials:'Testimonios',cantons:'Zonas atendidas',steps:'Pasos del servicio',ui:'Enlaces y botones'}
const HomeContentField:JSONFieldClientComponent=({path,readOnly})=> {
  const {value,setValue,disabled}=useField<unknown>({path})
  const locale=(useLocale()?.code || 'es') as Locale
  const overrides=cleanHomeContent(value)
  const entries=homeTextEntries(locale).filter(([key])=>key.startsWith('ui.'))
  const groups=new Map<string,[string,string][]>()
  for (const entry of entries) {
    const group=entry[0].split('.')[0].replace(/(?:Title|Intro|Text)$/,'')
    groups.set(group,[...(groups.get(group)||[]),entry])
  }
  return <section className="home-content-fields"><h3>Enlaces y botones de Inicio</h3><p>Edita aquí las etiquetas de los enlaces. Los títulos, párrafos y tarjetas se gestionan en Contenido de Inicio. Cada idioma se guarda por separado.</p>{Array.from(groups,([group,items])=><details key={group}><summary>{sectionNames[group] || items[0][1]}</summary>{items.map(([key,fallback])=><label key={key}>{fallback}<textarea aria-label={`Inicio: ${key}`} readOnly={readOnly || disabled} value={overrides[key] ?? fallback} onChange={event=>setValue({...overrides,[key]:event.target.value})}/></label>)}</details>)}</section>
}
export default HomeContentField
