import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from '@/i18n/config'
import type { Service, Media } from '@/payload-types'
import { publicMessages } from '@/i18n/public-messages'
import PublicImage from '@/components/layout/PublicImage'
import CatalogBackLink from './CatalogBackLink'
import ServicePhotoTransition from './ServicePhotoTransition'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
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
            <ServicePhotoTransition serviceId={service.id} enabled={!controls && Boolean(service.coverImage)}>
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
                  desktopFraming={service.coverImage}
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
            </ServicePhotoTransition>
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
                  <SiteIcon name="message" />
                </a>
              ) : (
                <p>{t.missingWhatsApp}</p>
              )}
            </section>
          </div>
        </div>
      </article>
    </main>
  )
}
