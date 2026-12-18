'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FieldPathContext, SelectField, TextField, UploadField, useAllFormFields, useDocumentInfo, useForm,
  useFormProcessing, useFormSubmitted, useLocale,
} from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'
import type { Page } from '@/payload-types'
import { isEditableWhyPath, visualChannel } from '@/lib/visual-editor'
import {isEditableContactPath} from '@/lib/contact-content'
import {aboutImageLabels, cleanAboutSectionCopy, isAboutImagePath, isAboutSectionCopyKey, isEditableAboutPath} from '@/lib/about-visual-editor'
import {isRemainingTextPath} from '@/lib/remaining-visual-editor'
import {cleanHomeContent,isHomeTextPath} from '@/lib/home-content'
import {isNativeHomePath} from '@/lib/home-visual-editor'
import {cleanServicesSectionCopy, isServicesSectionCopyKey} from '@/lib/services-section-copy'
import './why-visual-editor.css'
import {RecordVisualEditor} from './RecordVisualEditor'
import VisualFieldPanel from './VisualFieldPanel'
import SiteTypographyPanel from './SiteTypographyPanel'
import VisualEditorWorkspace from './VisualEditorWorkspace'
import {aboutBannerMediaField, aboutBannerVideoField, aboutIntroMediaField, aboutIntroVideoField} from '@/blocks/AboutFields'

const aboutMediaPath = 'about.bannerMedia'
const aboutVideoPath = 'about.bannerVideoUrl'
const aboutIntroMediaPath = 'about.introMedia'
const aboutIntroVideoPath = 'about.introVideoUrl'
const homeVideoPath = 'home.0.heroVideo'
const servicesPhotoPath = 'servicesContent.presentationImage'
const catalogSections = {
  title: 'Textos del catálogo y cotización',
  tabs: ['Catálogo y categorías', 'Solicitud de cotización'],
}
const contactLocationSections = {title: 'Visita y ubicación', tabs: ['Visita y ubicación'], fields: ['showVisit', 'showMap']}

const PageVisualEditor: UIFieldClientComponent = ({readOnly}) => {
  const {id} = useDocumentInfo()
  const currentLocale = useLocale()
  const locale = currentLocale?.code || 'es'
  const [fields] = useAllFormFields()
  const isContact = fields.pageDesign?.value === 'contact'
  const isAbout = fields.pageDesign?.value === 'about'
  const design=String(fields.pageDesign?.value)
  const previewKind = design==='why-choose-us' ? 'why' : design
  const previewTitles:Record<string,string>={why:'¿Por qué elegirnos?',contact:'Contacto',about:'Nuestra Empresa',home:'Inicio',services:'Servicios',projects:'Trabajos realizados'}
  const {getData, getField, dispatchFields, setModified, disabled} = useForm()
  readOnly = Boolean(readOnly || disabled)
  const processing = useFormProcessing()
  const submitted = useFormSubmitted()
  const [visual, setVisual] = useState(true)
  const [editable, setEditable] = useState(true)
  const [mobile, setMobile] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  const [imagePath, setImagePath] = useState('heroImage')
  const [ready, setReady] = useState(false)
  const [panel,setPanel]=useState<string>()
  const [typographyOpen, setTypographyOpen] = useState(false)
  const iframe = useRef<HTMLIFrameElement>(null)
  const closeImage = useRef<HTMLButtonElement>(null)
  const invalidPaths = Object.entries(fields).filter(([,field]) => field.valid === false).map(([path]) => path).join('|')

  const sendState = useCallback(() => {
    const data = getData()
    iframe.current?.contentWindow?.postMessage({
      channel: visualChannel, type: 'state', editable: editable && !readOnly && !processing,
      page: {id: Number(id), title: data.title, whyChooseUs: data.whyChooseUs, heroImage: data.heroImage, contact: data.contact, about: data.about, home:data.home, homeContent:data.homeContent, servicesContent:data.servicesContent, projectsContent:data.projectsContent},
    }, window.location.origin)
  }, [getData, id, editable, readOnly, processing])

  const connectFrame = useCallback(() => {
    iframe.current?.contentWindow?.postMessage({channel: visualChannel, type: 'connect'}, window.location.origin)
    sendState()
  }, [sendState])

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== iframe.current?.contentWindow || event.data?.channel !== visualChannel) return
      const message = event.data
      if (message.type === 'ready') { setReady(true); sendState(); return }
      if (readOnly || processing || !editable) return
      if(message.type==='field' && design==='home' && /^home\.0\.(pillars|compareItems|sectors|qualities|testimonials|steps|cantons)$/.test(message.path)) {setPanel(message.path);return}
      if(message.type==='field' && ((design==='projects' && message.path==='projectsContent') || (design==='services' && message.path==='servicesContent'))) {setPanel(message.path);return}
      if(message.type==='field' && isAbout && message.path===aboutIntroMediaPath) {setPanel(aboutIntroMediaPath);setImageOpen(false);return}
      if (message.type === 'image') {
        if (isAbout && !isAboutImagePath(message.path)) return
        const isServicesPhoto = design === 'services' && message.path === servicesPhotoPath
        if (['home','services','projects'].includes(design) && message.path!=='heroImage' && !isServicesPhoto) return
        setImagePath(isServicesPhoto ? servicesPhotoPath : isAbout ? message.path : 'heroImage')
        setImageOpen(true)
        return
      }
      if (message.type !== 'change' || typeof message.value !== 'string' || message.value.length>12000) return
      const data = getData() as unknown as Page
      const copyPath = isAbout ? 'about.sectionCopy' : design === 'services' ? 'servicesContent.sectionCopy' : undefined
      if (copyPath && typeof message.path === 'string' && message.path.startsWith(copyPath + '.')) {
        const key = message.path.slice(copyPath.length + 1)
        if (!(isAbout ? isAboutSectionCopyKey(key) : isServicesSectionCopyKey(key))) return
        const field = getField(copyPath)
        const current = isAbout ? cleanAboutSectionCopy(field?.value) : cleanServicesSectionCopy(field?.value)
        if (current[key] === message.value) return
        dispatchFields({type: 'UPDATE', path: copyPath, value: {...current, [key]: message.value}, valid: true})
        setModified(true)
        return
      }
      if (design==='home' && typeof message.path==='string' && message.path.startsWith('homeContent.')) {
        if (!isHomeTextPath(message.path)) return
        const current=cleanHomeContent(getField('homeContent')?.value)
        const key=message.path.slice(12)
        if (current[key]===message.value) return
        dispatchFields({type:'UPDATE',path:'homeContent',value:{...current,[key]:message.value},valid:true,errorMessage:undefined})
        setModified(true)
        return
      }
      if (!(isContact ? isEditableContactPath(message.path, data) : isAbout ? isEditableAboutPath(message.path, data) : design==='home' ? isNativeHomePath(message.path,data) : design==='why-choose-us' ? isEditableWhyPath(message.path, data) : isRemainingTextPath(design,message.path))) return
      const field = getField(message.path)
      if (field?.value === message.value) return
      dispatchFields({type: 'UPDATE', path: message.path, value: message.value, valid: true, errorMessage: undefined})
      setModified(true)
    }
    window.addEventListener('message', receive)
    connectFrame()
    return () => window.removeEventListener('message', receive)
  }, [getData, getField, dispatchFields, setModified, readOnly, processing, editable, sendState, connectFrame, isContact, isAbout, design,locale])

  useEffect(() => { if (ready) sendState() }, [fields, ready, sendState])
  useEffect(() => { if (imageOpen) closeImage.current?.focus() }, [imageOpen])
  useEffect(() => {
    if (submitted && invalidPaths) setVisual(false)
  }, [submitted, invalidPaths])

  if (design==='standard') return <RecordVisualEditor kind="standard" readOnly={readOnly}/>
  if (!['why-choose-us','contact','about','home','services','projects'].includes(design)) return null
  if (!id) return <p className="why-visual-new">Guarda primero la nueva página para abrir su editor visual.</p>

  return <VisualEditorWorkspace
    visual={visual} onVisualChange={setVisual} mobile={mobile} onMobileChange={setMobile}
    editable={editable} onEditableChange={setEditable}
    settings={<>
        {isContact && <a className="why-visual-settings-link" href="/admin/globals/company-settings" target="_blank" rel="noopener noreferrer">Datos de la empresa ↗</a>}
        {isContact && <button type="button" aria-expanded={panel === 'contact'} onClick={() => setPanel(panel === 'contact' ? undefined : 'contact')}>Visita y ubicación</button>}
        {['home','services'].includes(design) && <a className="why-visual-settings-link" href="/admin/collections/services" target="_blank" rel="noopener noreferrer">Administrar servicios ↗</a>}
        {['home','projects'].includes(design) && <a className="why-visual-settings-link" href="/admin/collections/projects" target="_blank" rel="noopener noreferrer">Administrar trabajos ↗</a>}
          {design==='home' && <button type="button" aria-expanded={panel === homeVideoPath} onClick={() => setPanel(panel === homeVideoPath ? undefined : homeVideoPath)}>Cambiar video de portada</button>}
          {!readOnly && <button type="button" aria-expanded={typographyOpen} onClick={() => setTypographyOpen(!typographyOpen)}>Tipografía del sitio</button>}
          {isAbout && <button type="button" aria-expanded={panel === aboutMediaPath} onClick={() => setPanel(panel === aboutMediaPath ? undefined : aboutMediaPath)}>Portada</button>}
          {isAbout && <button type="button" aria-expanded={panel === aboutIntroMediaPath} onClick={() => {setPanel(panel === aboutIntroMediaPath ? undefined : aboutIntroMediaPath);setImageOpen(false)}}>Presentación multimedia</button>}
    </>}
  >
    {visual && <>
      {panel === homeVideoPath ? (
        <section className="why-visual-image-panel" aria-label="Cambiar video de portada">
          <div><h3>Video de fondo de la portada</h3><button type="button" onClick={() => setPanel(undefined)}>Cerrar</button></div>
          <p>Elige un video de tu dispositivo. Acepta MP4 y WebM. Si no seleccionas otro, se seguirá mostrando el video actual de MAGIE. El cambio se guarda al publicar la página.</p>
          <FieldPathContext value={homeVideoPath}>
            <UploadField path={homeVideoPath} schemaPath="pages.home.heroVideo" readOnly={readOnly || processing} field={{
              name: 'heroVideo', type: 'upload', relationTo: 'home-videos', label: 'Seleccionar o subir video',
              admin: { sortOptions: '-updatedAt', description: 'Puedes seleccionar un video ya subido o elegir uno desde tu dispositivo.' },
            }} />
          </FieldPathContext>
        </section>
      ) : panel === aboutMediaPath ? (
        <section className="why-visual-image-panel" aria-labelledby="about-cover-panel-title">
          <div>
            <h3 id="about-cover-panel-title">Portada</h3>
            <button type="button" className="why-visual-panel-close" aria-label="Cerrar panel de portada" onClick={() => setPanel(undefined)}>
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <FieldPathContext value={aboutMediaPath}>
            <SelectField path={aboutMediaPath} field={aboutBannerMediaField} readOnly={readOnly || processing} />
          </FieldPathContext>
          {fields[aboutMediaPath]?.value === 'image' ? (
            <FieldPathContext value="heroImage">
              <UploadField path="heroImage" schemaPath="pages.heroImage" readOnly={readOnly || processing} field={{
                name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Imagen de portada',
              }} />
            </FieldPathContext>
          ) : (
            <FieldPathContext value={aboutVideoPath}>
              <TextField path={aboutVideoPath} field={aboutBannerVideoField} validate={aboutBannerVideoField.validate} readOnly={readOnly || processing} />
            </FieldPathContext>
          )}
        </section>
      ) : panel === aboutIntroMediaPath ? (
        <section className="why-visual-image-panel" aria-labelledby="about-intro-media-title">
          <div>
            <h3 id="about-intro-media-title">¿Quiénes somos? · Imágenes o video</h3>
            <button type="button" className="why-visual-panel-close" aria-label="Cerrar presentación multimedia" onClick={() => setPanel(undefined)}><span aria-hidden="true">×</span></button>
          </div>
          <FieldPathContext value={aboutIntroMediaPath}>
            <SelectField path={aboutIntroMediaPath} field={aboutIntroMediaField} readOnly={readOnly || processing} />
          </FieldPathContext>
          {fields[aboutIntroMediaPath]?.value === 'video' ? (
            <FieldPathContext value={aboutIntroVideoPath}>
              <TextField path={aboutIntroVideoPath} field={aboutIntroVideoField} validate={aboutIntroVideoField.validate} readOnly={readOnly || processing} />
            </FieldPathContext>
          ) : (['about.firstImage', 'about.secondImage'] as const).map(path => (
            <FieldPathContext key={path} value={path}>
              <UploadField path={path} schemaPath={`pages.${path}`} readOnly={readOnly || processing} field={{
                name: path.split('.').at(-1)!, type: 'upload', relationTo: 'media', label: aboutImageLabels[path],
              }} />
            </FieldPathContext>
          ))}
        </section>
      ) : panel && <VisualFieldPanel collection="pages" path={panel} readOnly={readOnly || processing} onClose={()=>setPanel(undefined)} sections={panel === 'servicesContent' ? catalogSections : panel === 'contact' ? contactLocationSections : undefined}/>}
      {imageOpen && !isContact && <section className="why-visual-image-panel" aria-labelledby="why-image-panel-title">
        <div><h3 id="why-image-panel-title">{imagePath === servicesPhotoPath ? 'Imagen de presentación' : aboutImageLabels[imagePath]}</h3><button ref={closeImage} type="button" onClick={() => setImageOpen(false)}>Cerrar selección</button></div>
        <FieldPathContext key={imagePath} value={imagePath}><UploadField path={imagePath} schemaPath={`pages.${imagePath}`} readOnly={readOnly || processing} field={{
          name: imagePath.split('.').at(-1)!, type: 'upload', relationTo: 'media', label: 'Elige o sube una fotografía',
          admin: {sortOptions: '-updatedAt', description: 'La selección se guarda al guardar el borrador o publicar la página.'},
        }} /></FieldPathContext>
      </section>}
      {!ready && <p className="why-visual-loading" role="status">Cargando la página para editar… Si no aparece, puedes utilizar el formulario completo.</p>}
      <div className="why-visual-workspace">
        {typographyOpen && !readOnly && <SiteTypographyPanel iframe={iframe} onClose={() => setTypographyOpen(false)} />}
        <div className="why-visual-canvas" data-mobile={mobile}>
          <iframe
            key={`${id}-${locale}-${previewKind}`} ref={iframe} title={`Página ${previewTitles[previewKind]} editable`}
            src={`/${locale}/editor/${previewKind}/${id}`} onLoad={() => { setReady(false); connectFrame() }}
            referrerPolicy="same-origin"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </>}
  </VisualEditorWorkspace>
}

export default PageVisualEditor
