import type { Locale } from '@/i18n/config'
import type { Service, Media } from '@/payload-types'
import { publicMessages } from '@/i18n/public-messages'
import PublicImage from '@/components/layout/PublicImage'
import CatalogBackLink from './CatalogBackLink'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { safeExternalLink } from '@/lib/project-card'
import RecordText, {
  RecordFieldButton,
  type RecordControls,
} from '@/components/visual-editor/RecordText'
import './service-detail.css'
export default function ServiceDetailView({
  service,
  locale,
  company,
  catalogPath,
  controls,
}: {
  service: Service
  locale: Locale
  company: { whatsapp: string }
  catalogPath: string
  controls?: RecordControls
}) {
  const t = publicMessages[locale]
  const imageSource = (image: number | Media | null | undefined) =>
    controls
      ? typeof image === 'object'
        ? image?.url || undefined
        : undefined
      : image
        ? `/es/servicios/imagen/${service.id}?media=${typeof image === 'object' ? image.id : image}`
        : undefined
  const phone = company.whatsapp.replace(/\D/g, '')
  const whatsapp = /^[1-9]\d{6,14}$/.test(phone)
    ? buildWhatsAppUrl(
        phone,
        t.quoteService + ' ' + service.title?.replace(/[.!?]+$/, '') + '.',
      )
    : undefined
  return (
    <main
      className="services-site service-info-page"
      key={service.id + '-' + locale}
    >
      <article className="service-info">
        <CatalogBackLink catalogPath={catalogPath} label={t.backCatalog} />
        <div
          className={
            'service-info__hero' +
            (!service.coverImage ? ' service-info__hero--text' : '')
          }
        >
          {(service.coverImage || controls?.editable) && (
            <figure className="service-info__photo">
              {service.coverImage ? (
                <PublicImage
                  src={imageSource(service.coverImage)}
                  alt={
                    typeof service.coverImage === 'object'
                      ? service.coverImage.alt
                      : ''
                  }
                  fetchPriority="high"
                  loading="eager"
                  variant="hero"
                  sizes="(max-width: 900px) 92vw, 50vw"
                  style={
                    typeof service.coverImage === 'object'
                      ? {
                          objectPosition: `${service.coverImage.focalX ?? 50}% ${service.coverImage.focalY ?? 50}%`,
                        }
                      : undefined
                  }
                />
              ) : (
                <div className="record-photo-pending">Fotografía pendiente</div>
              )}
              <RecordFieldButton
                path="coverImage"
                label="Cambiar fotografía de portada"
                controls={controls}
              />
            </figure>
          )}
          <div className="service-info__body">
            <p className="service-info__eyebrow">
              {
                {
                  es: 'Acerca del servicio',
                  de: 'Über diese Leistung',
                  fr: 'À propos du service',
                  it: 'Informazioni sul servizio',
                }[locale]
              }
            </p>
            <RecordText
              as="h1"
              path="title"
              value={service.title}
              label="Título del servicio"
              controls={controls}
            />
            {controls?.editable && (
              <div>
                <span>
                  {typeof service.category === 'object'
                    ? service.category?.name
                    : 'Categoría del servicio'}
                </span>
                <RecordFieldButton
                  path="category"
                  label="Cambiar categoría"
                  controls={controls}
                />
              </div>
            )}
            {(service.summary || controls?.editable) && (
              <RecordText
                as="p"
                className="service-info__summary"
                path="summary"
                value={service.summary}
                label="Resumen del servicio"
                controls={controls}
              />
            )}
            {(service.description || controls?.editable) && (
              <div className="service-copy">
                {service.description && (
                  <RichText
                    data={service.description}
                    converters={({ defaultConverters }) => ({
                      ...defaultConverters,
                      heading: ({ node, nodesToJSX }) => (
                        <h2>{nodesToJSX({ nodes: node.children })}</h2>
                      ),
                    })}
                  />
                )}
                <RecordFieldButton
                  path="description"
                  label="Editar descripción con formato"
                  controls={controls}
                />
              </div>
            )}
            <section className="service-info__quote">
              <h2 className="service-info__eyebrow">{t.quoteShort}</h2>
              {whatsapp ? (
                <a
                  className="service-info__contact"
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.quoteWhatsApp}
                >
                  <span>{company.whatsapp}</span>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a9 9 0 0 1-13 8.1L3 21l1.4-5A9 9 0 1 1 21 11.5Z" />
                    <path d="M8 7c0 5 4 8 8 8l1-2-3-1-1 1c-2-1-3-2-4-4l1-1-1-2Z" />
                  </svg>
                </a>
              ) : (
                <p>{t.missingWhatsApp}</p>
              )}
            </section>
          </div>
        </div>
        {(!!service.benefits?.length || controls?.editable) && (
          <section>
            <h2>{t.benefits}</h2>
            <RecordFieldButton
              path="benefits"
              label="Añadir, ordenar o quitar beneficios"
              controls={controls}
            />
            <ul>
              {service.benefits?.map((item, index) => (
                <li key={item.id || index}>
                  <RecordText
                    path={`benefits.${index}.text`}
                    value={item.text}
                    label="Beneficio del servicio"
                    controls={controls}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        {(!!service.gallery?.length || controls?.editable) && (
          <section>
            <h2>{t.gallery}</h2>
            <RecordFieldButton
              path="gallery"
              label="Editar fotografías de la galería"
              controls={controls}
            />
            <div className="gallery">
              {service.gallery?.map((image) => (
                <PublicImage
                  key={typeof image === 'object' ? image.id : image}
                  src={imageSource(image)}
                  alt={typeof image === 'object' ? image.alt : ''}
                  loading="lazy"
                  sizes="auto, (max-width: 600px) 90vw, 38vw"
                />
              ))}
            </div>
          </section>
        )}
        {(!!service.externalMedia?.length || controls?.editable) && (
          <section>
            <h2>{t.moreService}</h2>
            <RecordFieldButton
              path="externalMedia"
              label="Editar enlaces multimedia"
              controls={controls}
            />
            <div className="external-links">
              {service.externalMedia?.map((item) => {
                if (typeof item !== 'object' || !safeExternalLink(item.url))
                  return null
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.title} ↗
                  </a>
                )
              })}
            </div>
          </section>
        )}
      </article>
    </main>
  )
}
