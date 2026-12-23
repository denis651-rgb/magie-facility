import type { ReactNode } from 'react'
import type { Page } from '@/payload-types'
import { pageImageURL } from '@/lib/page-preview-media'
import type { Locale } from '@/i18n/config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import PublicImage from './PublicImage'
import RevealHeading from '@/components/about/RevealHeading'
import RecordText, {
  RecordFieldButton,
  type RecordControls,
} from '@/components/visual-editor/RecordText'

export default function StandardPageView({
  page,
  locale,
  controls,
  catalog,
}: {
  page: Page
  locale: Locale
  controls?: RecordControls
  catalog?: ReactNode
}) {
  const image = page.heroImage
  const src = controls
    ? typeof image === 'object'
      ? image?.url || undefined
      : undefined
    : image
      ? pageImageURL(page, image, locale)
      : undefined
  return (
    <main className="services-site">
      <article className="service-detail">
        {controls ? <RecordText
          as="h1"
          path="title"
          value={page.title}
          label="Título de la página"
          controls={controls}
        /> : <RevealHeading as="h1" value={page.title} variant="site" />}
        {image && (
          <PublicImage
            className="service-cover"
            data-site-reveal={!controls ? "image" : undefined}
            src={src}
            alt={typeof image === 'object' ? image.alt : ''}
            variant="hero"
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 900px) 94vw, 1200px"
          />
        )}
        {!image && controls?.editable && (
          <div className="record-photo-pending">Imagen pendiente</div>
        )}
        <RecordFieldButton
          path="heroImage"
          label="Cambiar imagen de la página"
          controls={controls}
        />
        {page.content && (
          <div className="service-copy" data-site-reveal={!controls ? "fade" : undefined}>
            <RichText data={page.content} />
          </div>
        )}
        <RecordFieldButton
          path="content"
          label="Editar contenido con formato"
          controls={controls}
        />
        <RecordFieldButton
          path="showServices"
          label="Mostrar u ocultar catálogo de servicios"
          controls={controls}
        />
      </article>
      {page.showServices && catalog}
    </main>
  )
}
