import {createElement, type ReactNode} from 'react'
import type {Locale} from '@/i18n/config'
import type {Media, Page, CompanySetting} from '@/payload-types'
import {publicMessages} from '@/i18n/public-messages'
import {aboutMultilineFields, aboutImageLabels} from '@/lib/about-visual-editor'
import InlineVisualText, {type VisualTextTag} from '@/components/visual-editor/InlineVisualText'
import PublicImage from '@/components/layout/PublicImage'
import AboutMotion from './AboutMotion'
import ValueIcon from './ValueIcon'

export type AboutViewProps = {
  page: Page; locale: Locale; company: Pick<CompanySetting,'tradeName'>;
  quoteHref: string; whatsapp: boolean; introFallback?: ReactNode; introFallbackText: string;
}
export type AboutVisualControls = {
  editable: boolean; images: Record<string, Media>;
  onChange: (path: string, value: string) => void; onImage: (path: string) => void;
}
export default function AboutPageView({page,locale,company,quoteHref,whatsapp:validPhone,introFallback,introFallbackText,controls}: AboutViewProps & {controls?:AboutVisualControls}) {
  const t = publicMessages[locale]
  const about = page.about
  const name = company.tradeName || 'MAGIE Facility Service C&D'
  const button = about?.buttonLabel || t.quoteShort
  const text = (field: string, value: string, label: string, as: VisualTextTag, className?: string, id?: string) => {
    const textClass = ['about-text',className].filter(Boolean).join(' ')
    return controls ? <InlineVisualText path={`about.${field}`} {...{value,label,as,id}} className={textClass} multiline={aboutMultilineFields.has(field)} editable={controls.editable} onChange={controls.onChange} /> : createElement(as,{id,className:textClass,'data-reveal':['bannerTitle','valuesTitle','purposeTitle'].includes(field) ? 'up' : undefined},value)
  }
  const imageSrc = (image: Media | number) => '/media/paginas/' + page.id + '?media=' + (typeof image === 'object' ? image.id : image)
  const position = (image: Media | number, defaultY = 50) => typeof image === 'object' ? `${image.focalX ?? 50}% ${image.focalY ?? defaultY}%` : undefined
  const first = about?.firstImage || page.heroImage
  const second = about?.secondImage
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
    </div> : picture
  }
  const content = (
      <main className="about-page" lang={locale}>
        <section className="about-banner" aria-labelledby="about-title">
          {page.heroImage && (
            <PublicImage
              src={controls ? controls.images.heroImage?.url || undefined : imageSrc(page.heroImage)}
              alt=""
              variant="hero"
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="about-banner__image"
              style={{ objectPosition: position(controls?.images.heroImage || page.heroImage, 42) }}
            />
          )}
          <div className="about-banner__shade" />
          {controls?.editable && <button type="button" className="why-edit-image" onClick={() => controls.onImage('heroImage')}>Cambiar fotografía del banner</button>}
          <div className="about-container about-banner__content">
            <p>{name}</p>
            {text('bannerTitle', about?.bannerTitle || t.about, 'Título del banner', 'h1', undefined, 'about-title')}
            {(about?.bannerSubtitle || controls) && text('bannerSubtitle', about?.bannerSubtitle || '', 'Subtítulo del banner', 'div', 'about-banner__subtitle')}
          </div>
        </section>

        <section
          className="about-container about-intro"
          aria-labelledby="about-intro-title"
        >
          <div className="about-intro__copy" data-reveal="left">
            <p className="about-eyebrow">{t.about}</p>
            {text('introTitle', about?.introTitle || t.who, 'Título de la presentación', 'h2', undefined, 'about-intro-title')}
            {(about?.introText || controls) ? text('introText', about?.introText || introFallbackText, 'Presentación de la empresa', 'p', 'about-prose') : introFallback}
            <a
              className="about-button"
              href={quoteHref}
              target={validPhone ? "_blank" : undefined}
              rel={validPhone ? "noopener noreferrer" : undefined}
            >
              {text('buttonLabel', button, 'Texto del botón de cotización', 'span')}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          {(first || second || controls?.editable) && (
            <div
              className={
                "about-photos" + (!second && !controls?.editable ? " about-photos--single" : "")
              }
            >
              {(first || controls?.editable) && photo(first, 'about.firstImage')}
              {(second || controls?.editable) && photo(second, 'about.secondImage', true)}
            </div>
          )}
        </section>

        {!!about?.values?.length && (
          <section
            className="about-values"
            aria-labelledby="about-values-title"
          >
            <div className="about-container">
              <p className="about-eyebrow">{name}</p>
              {text('valuesTitle', about.valuesTitle || t.values, 'Título de valores', 'h2', undefined, 'about-values-title')}
              <ul>
                {about.values.map((value, index) => (
                  <li key={value.id || value.label} data-reveal="right">
                    <span className="about-value-mark" aria-hidden="true">
                      <ValueIcon label={value.label} />
                    </span>
                    {text(`values.${index}.label`, value.label, `Valor corporativo ${index + 1}`, 'h3')}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section
          className="about-purpose"
          aria-labelledby="about-purpose-title"
        >
          <div className="about-container">
            <p className="about-eyebrow">{name}</p>
            {text('purposeTitle', about?.purposeTitle || t.purpose, 'Título destacado de misión y visión', 'h2', undefined, 'about-purpose-title')}
            {!about?.approved && (
              <p className="about-review-note">{t.provisional}</p>
            )}
            <div className="about-purpose__grid">
              <section data-reveal="up">
                <span className="about-purpose__mark" aria-hidden="true">
                  <ValueIcon label="mission" />
                </span>
                {text('missionTitle', about?.missionTitle || t.mission, 'Título de misión', 'h3')}
                {(about?.mission || controls) && text('mission', about?.mission || '', 'Misión', 'p')}
              </section>
              <section data-reveal="up">
                <span className="about-purpose__mark" aria-hidden="true">
                  <ValueIcon label="vision" />
                </span>
                {text('visionTitle', about?.visionTitle || t.vision, 'Título de visión', 'h3')}
                {(about?.vision || controls) && text('vision', about?.vision || '', 'Visión', 'p')}
              </section>
            </div>
          </div>
        </section>
      </main>
  );
  return controls ? content : <AboutMotion key={page.id + "-" + locale}>{content}</AboutMotion>;
}
