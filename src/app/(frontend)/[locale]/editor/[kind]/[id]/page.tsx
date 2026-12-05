import {headers} from 'next/headers'
import {notFound} from 'next/navigation'
import {getPayload} from 'payload'
import config from '@payload-config'
import {isActiveAdmin} from '@/access/roles'
import {isLocale} from '@/i18n/config'
import ContentVisualFrame from '@/components/visual-editor/ContentVisualFrame'
import HomePage from '@/components/home/HomePage'
import ServicesLanding from '@/components/services/ServicesLanding'
import ProjectsPage from '@/components/portfolio/ProjectsPage'
export const dynamic='force-dynamic'
export const metadata={title:'Edición visual · MAGIE',robots:{index:false,follow:false}}
export default async function VisualContentPage({params}:{params:Promise<{locale:string;kind:string;id:string}>}) {
  const {locale,kind,id}=await params
  if (!isLocale(locale) || !['home','services','projects'].includes(kind) || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound()
  const payload=await getPayload({config})
  const {user}=await payload.auth({headers:await headers()})
  if (!isActiveAdmin(user)) notFound()
  const page=await payload.findByID({collection:'pages',id:Number(id),locale,fallbackLocale:false,draft:true,depth:1,user,overrideAccess:false,disableErrors:true})
  if (!page || page.pageDesign!==kind) notFound()
  return <ContentVisualFrame page={page}>{kind==='home' ? <HomePage locale={locale} pageOverride={page} visualEditor/> : kind==='services' ? <ServicesLanding locale={locale} page={page} visualEditor/> : <ProjectsPage locale={locale} page={page} visualEditor/>}</ContentVisualFrame>
}
