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
import RecordVisualFrame from '@/components/visual-editor/RecordVisualFrame'
import {recordCollections,type RecordKind} from '@/lib/record-visual-editor'
import {projectCardLabels} from '@/lib/project-card'
import {companyContact} from '@/lib/public-services'
import {publicCatalogPath} from '@/lib/public-pages'
import ServiceCatalog from '@/components/services/ServiceCatalog'
import PageTypographyScope from '@/components/layout/PageTypographyScope'
export const dynamic='force-dynamic'
export const metadata={title:'Edición visual · MAGIE',robots:{index:false,follow:false}}
export default async function VisualContentPage({params}:{params:Promise<{locale:string;kind:string;id:string}>}) {
  const {locale,kind,id}=await params
  if (!isLocale(locale) || !['home','services','projects','service','project','standard'].includes(kind) || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound()
  const payload=await getPayload({config})
  const {user}=await payload.auth({headers:await headers()})
  if (!isActiveAdmin(user)) notFound()
  if(kind==='service'||kind==='project'||kind==='standard') {
    const recordKind=kind as RecordKind
    const record=await payload.findByID({collection:recordCollections[recordKind],id:Number(id),locale,fallbackLocale:false,draft:true,depth:1,user,overrideAccess:false,disableErrors:true})
    if(!record || (kind==='standard'&&(!('pageDesign' in record)||record.pageDesign!=='standard')))notFound()
    const [company,catalogPath,projectPages]=await Promise.all([companyContact(),publicCatalogPath(locale),kind==='project'?payload.find({collection:'pages',locale,fallbackLocale:false,draft:false,depth:0,overrideAccess:true,where:{and:[{pageDesign:{equals:'projects'}},{_status:{equals:'published'}}]},limit:1}):undefined])
    return <PageTypographyScope pageId={kind==='standard'?Number(id):undefined}><RecordVisualFrame kind={recordKind} record={record} locale={locale} whatsapp={company.whatsapp} catalogPath={catalogPath} projectLabels={projectCardLabels(locale,projectPages?.docs[0]?.projectsContent)} catalog={kind==='standard'?<ServiceCatalog locale={locale}/>:undefined}/></PageTypographyScope>
  }
  const page=await payload.findByID({collection:'pages',id:Number(id),locale,fallbackLocale:false,draft:true,depth:1,user,overrideAccess:false,disableErrors:true})
  if (!page || page.pageDesign!==kind) notFound()
  return <ContentVisualFrame page={page} locale={locale}>{kind==='home' ? <HomePage locale={locale} pageOverride={page} visualEditor/> : kind==='services' ? <ServicesLanding locale={locale} page={page} visualEditor/> : <ProjectsPage locale={locale} page={page} visualEditor/>}</ContentVisualFrame>
}
