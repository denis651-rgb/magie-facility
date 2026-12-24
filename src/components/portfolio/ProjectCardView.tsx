import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from '@/i18n/config'
import type { Project } from '@/payload-types'
import { servicePath, contactSegments } from '@/lib/menu-routes'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { projectCardLabels } from '@/lib/project-card'
import Link from 'next/link'
import ProjectGallery from './ProjectGallery'
import type { VideoEmbed } from '@/lib/video-embed'
import VideoProviderIcon from './VideoProviderIcon'
import { videoEmbed } from '@/lib/video-embed'
import PageText from '@/components/visual-editor/PageText'
import PageControl from '@/components/visual-editor/PageControl'
import { portfolioCopy } from './copy'
import RecordText, {
  RecordFieldButton,
  type RecordControls,
} from '@/components/visual-editor/RecordText'
import './portfolio.css'
export type ProjectCardLabels = ReturnType<typeof projectCardLabels>
export default function ProjectCardView({
  project,
  locale,
  whatsapp,
  labels,
  controls,
}: {
  project: Project
  locale: Locale
  whatsapp: string
  labels: ProjectCardLabels
  controls?: RecordControls
}) {
  const {
    servicesLabel,
    projectContactLabel,
    projectQuoteMessage,
    relatedMediaLabel,
    openPhotoLabel,
  } = labels
  const phone = whatsapp.replace(/\D/g, '')
  const hasWhatsApp = /^[1-9]\d{6,14}$/.test(phone)
  const contact = `/${locale}/${contactSegments[locale]}`
  const photos = (project.gallery || [])
    .map((image) => ({
      src: controls
        ? typeof image === 'object'
          ? image.url || ''
          : ''
        : `/media/trabajos/${project.id}?media=${typeof image === 'object' ? image.id : image}`,
      alt: typeof image === 'object' ? image.alt || '' : '',
    }))
    .filter((photo) => photo.src)
  const services = (project.services || []).filter(
    (service) =>
      typeof service === 'object' &&
      service._status === 'published' &&
      service.title &&
      service.slug,
  )
  const external = (project.externalMedia || []).flatMap((item) => {
    if (typeof item !== 'object') return []
    const video = videoEmbed(item.url)
    if (!video) return []
    return [{ id: item.id, title: item.title, ...video }]
  })
  const mediaVideos = external.filter((item) => item.provider !== 'link')
  const externalLinks = external.filter((item) => item.provider === 'link')
  const hasMedia = photos.length > 0 || mediaVideos.length > 0
  return (
    <article
      className={`portfolio-project${
        hasMedia || controls?.editable ? '' : ' portfolio-project--text'
      }${mediaVideos.length ? ' portfolio-project--video' : ''}`}
    >
      {(hasMedia || controls?.editable) && (
        <div className="portfolio-project__media" data-site-reveal={!controls ? "image" : undefined}>
          {photos.length > 0 || mediaVideos.length > 0 ? (
            <ProjectGallery
              photos={photos}
              videos={mediaVideos.map(({ title, ...video }) => ({
                ...video,
                title: title || project.title,
              })) as Array<VideoEmbed & { id: string | number; title: string } >}
              title={project.title}
              locale={locale}
              openLabel={openPhotoLabel}
            />
          ) : controls?.editable ? (
            <div className="record-photo-pending">Fotografías pendientes</div>
          ) : null}
          <RecordFieldButton
            path="gallery"
            label="Editar fotografías del trabajo"
            controls={controls}
          />
        </div>
      )}
      <div className="portfolio-project__copy" data-site-reveal={!controls ? "up" : undefined}>
        <PageControl
          collection="projects"
          id={project.id}
          label="Editar este trabajo"
        />
        <RecordFieldButton
          path="services"
          label="Asociar servicios a este trabajo"
          controls={controls}
        />
        {controls?.editable && !services.length && (
          <p>Selecciona los servicios que correspondan a este trabajo.</p>
        )}
        {services.length > 0 && (
          <ul
            className="portfolio-project__services"
            aria-label={servicesLabel}
          >
            {services.map(
              (service) =>
                typeof service === 'object' && (
                  <li key={service.id}>
                    <Link href={servicePath(locale, service.slug!)}>
                      {service.title}
                    </Link>
                  </li>
                ),
            )}
          </ul>
        )}
        <RecordText
          as="h2"
          path="title"
          value={project.title}
          label="Título del trabajo"
          controls={controls}
        />
        {(project.summary || controls?.editable) && (
          <RecordText
            as="p"
            className="portfolio-project__summary"
            path="summary"
            value={project.summary}
            label="Descripción del trabajo"
            controls={controls}
          />
        )}
        <RecordFieldButton
          path="externalMedia"
          label="Editar videos y enlaces"
          controls={controls}
        />
        {externalLinks.length > 0 && (
          <div
            className="portfolio-project__external"
            aria-label={relatedMediaLabel}
          >
            {externalLinks.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <VideoProviderIcon provider={item.provider} />{' '}
                {item.title || item.url}{' '}
                <span aria-hidden="true"><SiteIcon name="arrow-up-right"/></span>
              </a>
            ))}
          </div>
        )}
        <a
          className="portfolio-text-link"
          href={
            hasWhatsApp
              ? buildWhatsAppUrl(
                  phone,
                  `${projectQuoteMessage} «${project.title}».`,
                )
              : contact
          }
          target={hasWhatsApp ? '_blank' : undefined}
          rel={hasWhatsApp ? 'noopener noreferrer' : undefined}
        >
          {controls ? (
            projectContactLabel
          ) : (
            <PageText
              path="projectsContent.projectContactLabel"
              label="Botón de cotización del trabajo"
              value={projectContactLabel}
              fallback={portfolioCopy[locale].projectContact}
            />
          )}{' '}
          <span aria-hidden="true"><SiteIcon name="arrow-up-right"/></span>
        </a>
      </div>
    </article>
  )
}
