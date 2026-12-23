import { defaultAboutBannerImage } from "@/lib/page-banner-media";
import { pageImageURL } from "@/lib/page-preview-media";
import SiteIcon from "@/components/ui/SiteIcon";
import {createElement, type CSSProperties, type ReactNode} from 'react'
import type {Locale} from '@/i18n/config'
import type {Media, Page, CompanySetting} from '@/payload-types'
import {publicMessages} from '@/i18n/public-messages'
import {aboutMultilineFields, aboutImageLabels, cleanAboutSectionCopy, isAboutSectionCopyKey} from '@/lib/about-visual-editor'
import InlineVisualText, {type VisualTextTag} from '@/components/visual-editor/InlineVisualText'
import BannerEditButton from '@/components/visual-editor/BannerEditButton'
import PublicImage from '@/components/layout/PublicImage'
import AboutMotion from './AboutMotion'
import ValueIcon from './ValueIcon'
import MetricCounter from './MetricCounter'
import RevealHeading from './RevealHeading'
import AboutIntroVideo from './AboutIntroVideo'
import {youtubeVideoId} from '@/lib/youtube-video'

const metricIcons = { experience: 'calendar-clock', cities: 'globe', trainedStaff: 'users' } as const

const bannerTaglines = {
  es: 'Cuidamos espacios, construimos confianza.',
  de: 'Wir pflegen Räume und schaffen Vertrauen.',
  fr: 'Nous prenons soin de vos espaces et bâtissons la confiance.',
  it: 'Ci prendiamo cura degli spazi, costruiamo fiducia.',
} satisfies Record<Locale, string>

const commitment = {
  es: {
    title: 'Nuestro compromiso',
    quote: 'No solo cuidamos instalaciones, cuidamos la confianza que nuestros clientes depositan en nosotros.',
  },
  de: {
    title: 'Unser Engagement',
    quote: 'Wir kümmern uns nicht nur um Gebäude und Anlagen, sondern auch um das Vertrauen, das unsere Kunden in uns setzen.',
  },
  fr: {
    title: 'Notre engagement',
    quote: 'Nous prenons soin de vos installations et de la confiance que nos clients nous accordent.',
  },
  it: {
    title: 'Il nostro impegno',
    quote: 'Ci prendiamo cura delle strutture e della fiducia che i nostri clienti ripongono in noi.',
  },
} satisfies Record<Locale, { title: string; quote: string }>

const statsCopy = {
  es: {
    title: 'MAGIE en cifras',
    intro: 'Nuestra trayectoria refleja el compromiso y la dedicación que nos definen como empresa.',
    experience: 'Años de experiencia', cities: 'Ciudades atendidas', staff: 'Personal capacitado',
  },
  de: {
    title: 'MAGIE in Zahlen',
    intro: 'Unser Werdegang spiegelt das Engagement und die Hingabe wider, die uns als Unternehmen auszeichnen.',
    experience: 'Jahre Erfahrung', cities: 'Betreute Städte', staff: 'Geschultes Personal',
  },
  fr: {
    title: 'MAGIE en chiffres',
    intro: 'Notre parcours reflète l’engagement et le dévouement qui nous caractérisent en tant qu’entreprise.',
    experience: 'Années d’expérience', cities: 'Villes desservies', staff: 'Personnel formé',
  },
  it: {
    title: 'MAGIE in cifre',
    intro: 'Il nostro percorso riflette l’impegno e la dedizione che ci contraddistinguono come azienda.',
    experience: 'Anni di esperienza', cities: 'Città servite', staff: 'Personale formato',
  },
} satisfies Record<Locale, { title: string; intro: string; experience: string; cities: string; staff: string }>

export type AboutViewProps = {
  page: Page; locale: Locale; company: Pick<CompanySetting,'tradeName'>;
  quoteHref: string; whatsapp: boolean; introFallback?: ReactNode; introFallbackText: string;
}
export type AboutVisualControls = {
  editable: boolean; images: Record<string, Media>;
  onChange: (path: string, value: string) => void; onImage: (path: string) => void; onMedia: () => void;
}
export default function AboutPageView({page,locale,company,quoteHref,whatsapp:validPhone,introFallback,introFallbackText,controls}: AboutViewProps & {controls?:AboutVisualControls}) {
  const t = publicMessages[locale]
  const about = page.about
  const sectionCopy = cleanAboutSectionCopy(about?.sectionCopy)
  const stats = statsCopy[locale]
  const indicators = ([
    { key: 'experience', value: about?.experienceValue?.trim() || '+5', label: about?.experienceLabel?.trim() || stats.experience },
    { key: 'cities', value: about?.citiesValue?.trim() || '', label: about?.citiesLabel?.trim() || stats.cities },
    { key: 'trainedStaff', value: about?.trainedStaffValue?.trim() || '100%', label: about?.trainedStaffLabel?.trim() || stats.staff },
  ] satisfies { key: keyof typeof metricIcons; value: string; label: string }[]).filter(({ value }) => value || controls?.editable)
  const name = company.tradeName || 'MAGIE Facility Service C&D'
  const button = about?.buttonLabel || t.quoteShort
  const commitmentTitle = sectionCopy.commitmentTitle ?? commitment[locale].title
  const commitmentQuote = sectionCopy.commitmentQuote ?? commitment[locale].quote
  const text = (field: string, value: string, label: string, as: VisualTextTag, className?: string, id?: string) => {
    const textClass = ['about-text',className].filter(Boolean).join(' ')
    if (controls) return <InlineVisualText path={isAboutSectionCopyKey(field) ? `about.sectionCopy.${field}` : `about.${field}`} {...{value,label,as,id}} className={textClass} multiline={aboutMultilineFields.has(field)} editable={controls.editable} onChange={controls.onChange} />
    if (as === 'h1' || as === 'h2') return <RevealHeading as={as} {...{value,id}} className={textClass} />
    return createElement(as, { id, className: textClass }, value)
  }
  const imageSrc = (image: Media | number) => pageImageURL(page, image, locale)
  const position = (image: Media | number, defaultY = 50) => typeof image === 'object' ? `${image.focalX ?? 50}% ${image.focalY ?? defaultY}%` : undefined
  const bannerImage = page.heroImage
  const bannerPreview = controls?.images.heroImage
  const bannerPhoto = bannerPreview ?? bannerImage
  const bannerSrc = (controls ? bannerPreview?.url : bannerImage && imageSrc(bannerImage)) || defaultAboutBannerImage
  const first = about?.firstImage || page.heroImage
  const second = about?.secondImage
  const introVideo = about?.introMedia === 'video'
  const introVideoId = introVideo && about?.introVideoUrl ? youtubeVideoId(about.introVideoUrl) : undefined
  const photo = (image: Media | number | null | undefined, path: string, secondary = false) => {
    const preview = controls?.images[path] || (path === 'about.firstImage' && !about?.firstImage ? controls?.images.heroImage : undefined)
    const imageProps = image ? {
      src: controls ? preview?.url || undefined : imageSrc(image), alt: preview?.alt || (typeof image === 'object' ? image.alt : ''),
      width:640, height:800, sizes:'auto, (max-width: 767px) 90vw, 45vw',
      className:secondary ? 'about-photo about-photo--second' : 'about-photo', style:{objectPosition:position(preview || image)},
    } : undefined
    const picture = imageProps?.src ? <PublicImage {...imageProps} /> : null
    return controls?.editable ? <div className="about-edit-photo">
      {picture || <div className="about-photo about-photo-pending">Imagen pendiente</div>}
      <button type="button" className="why-edit-image" onClick={() => controls.onImage(path)}>{image ? 'Cambiar' : 'Añadir'} {aboutImageLabels[path].toLowerCase()}</button>
    </div> : picture && <div className="about-photo-frame">{picture}</div>
  }
  const content = (
      <main className="about-page" lang={locale}>
        <section className="about-banner" aria-labelledby="about-title">
          <PublicImage
            src={bannerSrc}
            alt=""
            variant="hero"
            sizes="100vw"
            loading="eager"
            className="about-banner__image"
            desktopFraming={bannerPhoto}
            style={{ objectPosition: bannerPhoto ? position(bannerPhoto) : undefined }}
          />
          <div className="about-banner__shade" />
          {controls?.editable && (
            <BannerEditButton
              label="Cambiar fotografía del banner"
              onClick={() => controls.onImage('heroImage')}
            />
          )}
          <div className="about-container about-banner__content">
            <p>{name}</p>
            {text('bannerTitle', about?.bannerTitle || t.about, 'Título del banner', 'h1', undefined, 'about-title')}
            <div data-reveal="subtitle">
              {text('bannerTagline', sectionCopy.bannerTagline ?? bannerTaglines[locale], 'Frase principal de portada', 'div', 'about-banner__tagline')}
              {(about?.bannerSubtitle || controls) && text('bannerSubtitle', about?.bannerSubtitle || '', 'Subtítulo del banner', 'div', 'about-banner__subtitle')}
            </div>
          </div>
        </section>

        <section
          className="about-container about-intro"
          aria-labelledby="about-intro-title"
        >
          <div className="about-intro__copy">
            {text('introTitle', about?.introTitle || t.who, 'Título de la presentación', 'h2', undefined, 'about-intro-title')}
            <div data-reveal="left">
              {(about?.introText || controls) ? text('introText', about?.introText || introFallbackText, 'Presentación de la empresa', 'p', 'about-prose') : introFallback}
            </div>
            <a
              className="about-button"
              href={quoteHref}
              target={validPhone ? "_blank" : undefined}
              rel={validPhone ? "noopener noreferrer" : undefined}
            >
              {text('buttonLabel', button, 'Texto del botón de cotización', 'span')}
              <span aria-hidden="true"><SiteIcon name="arrow-up-right"/></span>
            </a>
          </div>
          {(introVideo ? introVideoId || controls?.editable : first || second || controls?.editable) && (
            <div className="about-intro__media" data-site-reveal={!controls && introVideo ? "fade" : undefined}>
              {controls?.editable && <button type="button" className="about-intro__media-edit" onClick={controls.onMedia}>Editar imágenes o video</button>}
              {introVideo ? (introVideoId ? <AboutIntroVideo key={introVideoId} videoId={introVideoId} locale={locale} /> : (
                <div className="about-intro-video about-photo-pending">Añade el enlace de YouTube</div>
              )) : <div
              data-reveal="photos"
              className={
                "about-photos" + (!second && !controls?.editable ? " about-photos--single" : "")
              }
            >
              {(first || controls?.editable) && photo(first, 'about.firstImage')}
              {(second || controls?.editable) && photo(second, 'about.secondImage', true)}
              </div>}
            </div>
          )}
        </section>

        {about?.statsEnabled !== false && indicators.length > 0 && (
          <section className="about-container about-stats" aria-labelledby="about-stats-title">
            {text('statsTitle', about?.statsTitle?.trim() || stats.title, 'Título de trayectoria y cobertura', 'h2', undefined, 'about-stats-title')}
            {text('statsIntro', sectionCopy.statsIntro ?? stats.intro, 'Introducción de las cifras', 'p', 'about-stats__intro')}
            <ul className="about-stats__list" role="list">
              {indicators.map(({ key, value, label }) => (
                <li className="about-stats__card" data-reveal="up" key={key}>
                  <span className="about-stats__icon"><SiteIcon name={metricIcons[key]} /></span>
                  {controls
                    ? text(`${key}Value`, value, `Cifra de ${label}`, 'span', 'about-stats__value')
                    : <MetricCounter value={value} />}
                  {text(`${key}Label`, label, `Etiqueta de ${label}`, 'span', 'about-stats__label')}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!!about?.values?.length && (
          <section
            className="about-values"
            aria-labelledby="about-values-title"
          >
            <div className="about-container">
              <p className="about-eyebrow">{name}</p>
              {text('valuesTitle', about.valuesTitle || t.values, 'Título de valores', 'h2', undefined, 'about-values-title')}
              {(sectionCopy.valuesIntro || controls) && text('valuesIntro', sectionCopy.valuesIntro ?? '', 'Introducción de los valores', 'p', 'about-section-intro')}
            </div>
              <div className="about-values__strip" data-marquee style={{ '--about-values-entry-time': `${600 + (about.values.length - 1) * 100}ms` } as CSSProperties}><div className="about-values__track">{(controls ? [false] : [false,true]).map(duplicate => <ul className="about-values__list" key={String(duplicate)} aria-hidden={duplicate || undefined} role="list">
                {(about.values || []).map((value, index) => (
                  <li key={value.id || value.label} style={{ '--about-value-delay': `${index * 100}ms` } as CSSProperties}>
                    <span className="about-value-mark" aria-hidden="true">
                      <ValueIcon label={value.label} />
                    </span>
                    {text(`values.${index}.label`, value.label, `Valor corporativo ${index + 1}`, 'h3')}
                  </li>
                ))}
              </ul>)}</div></div>
          </section>
        )}

        <section
          className="about-purpose"
          aria-labelledby="about-purpose-title"
        >
          <div className="about-container">
            {text('purposeEyebrow', sectionCopy.purposeEyebrow ?? name, 'Etiqueta de misión y visión', 'p', 'about-eyebrow')}
            {text('purposeTitle', about?.purposeTitle || t.purpose, 'Título destacado de misión y visión', 'h2', undefined, 'about-purpose-title')}
            {(sectionCopy.purposeIntro || controls) && text('purposeIntro', sectionCopy.purposeIntro ?? '', 'Introducción de misión y visión', 'p', 'about-section-intro')}
            {!about?.approved && (
              <p className="about-review-note">{t.provisional}</p>
            )}
            <div className="about-purpose__grid">
              <section className="about-purpose__card about-purpose__card--mission" data-reveal="left">
                <span className="about-purpose__mark" aria-hidden="true">
                  <SiteIcon name="rocket" />
                </span>
                {text('missionTitle', about?.missionTitle || t.mission, 'Título de misión', 'h3')}
                {(about?.mission || controls) && text('mission', about?.mission || '', 'Misión', 'p')}
              </section>
              <section className="about-purpose__card about-purpose__card--vision" data-reveal="right">
                <span className="about-purpose__mark" aria-hidden="true">
                  <SiteIcon name="lightbulb" />
                </span>
                {text('visionTitle', about?.visionTitle || t.vision, 'Título de visión', 'h3')}
                {(about?.vision || controls) && text('vision', about?.vision || '', 'Visión', 'p')}
              </section>
            </div>
          </div>
        </section>
        <section className="about-commitment" aria-labelledby="about-commitment-title">
          <figure className="about-container">
            {text('commitmentTitle', commitmentTitle, 'Título del compromiso', 'h2', 'about-eyebrow', 'about-commitment-title')}
            <blockquote data-reveal="paragraph">
              {text('commitmentQuote', commitmentQuote, 'Frase del compromiso', 'p')}
            </blockquote>
            <figcaption>MAGIE FACILITY SERVICE C&amp;D</figcaption>
          </figure>
        </section>
      </main>
  );
  return controls ? content : <AboutMotion key={page.id + "-" + locale}>{content}</AboutMotion>;
}
