'use client'

import { useEffect, useRef, useState, type RefObject, type SyntheticEvent } from 'react'
import { useListDrawerContext } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import Link from 'next/link'
import { videoEmbed } from '@/lib/video-embed'
import { uploadPreviewSources } from '@/lib/admin-upload-url'
import { defaultAboutBannerImage, defaultContactBannerImage, defaultHomeBannerVideo, defaultProjectsBannerImage, homeVideoFileUrl } from '@/lib/page-banner-media'

type RecordValue = Record<string, unknown>

function objectValue(value: unknown): RecordValue | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as RecordValue
    : undefined
}

function textValue(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(' ')
  const object = objectValue(value)
  if (!object) return ''
  if (typeof object.text === 'string') return object.text.trim()
  if (object.root) return textValue(object.root)
  if (Array.isArray(object.children)) return object.children.map(textValue).filter(Boolean).join(' ')
  return ''
}

function relation(value: unknown): RecordValue | undefined {
  if (Array.isArray(value)) return value.map(objectValue).find(Boolean)
  return objectValue(value)
}

function relationRef(value: unknown): unknown {
  if (Array.isArray(value)) return value[0]
  return value
}

function relationId(value: unknown): string | number | undefined {
  if (typeof value === 'string' || typeof value === 'number') return value
  const object = objectValue(value)
  return typeof object?.id === 'string' || typeof object?.id === 'number' ? object.id : undefined
}

function shorten(value: string, length = 132) {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text
}

function showHomePreviewFrame(event: SyntheticEvent<HTMLVideoElement>) {
  const video = event.currentTarget
  if (Number.isFinite(video.duration)) {
    video.currentTime = Math.min(1, video.duration / 2)
  }
}

function FilePreview({ sources, alt, video, unavailable, homePreview }: {
  sources: string[]
  alt: string
  video: boolean
  unavailable: string
  homePreview?: RefObject<HTMLVideoElement | null>
}) {
  const [index, setIndex] = useState(0)
  const source = sources[index]
  if (!source) return <span className="magie-admin-card__placeholder">{unavailable}</span>
  const next = () => setIndex((previous) => previous + 1)
  return video
    ? <video
        key={source}
        ref={homePreview}
        src={source}
        muted
        loop={Boolean(homePreview)}
        playsInline
        preload="metadata"
        aria-label={alt}
        onLoadedMetadata={homePreview ? showHomePreviewFrame : undefined}
        onError={next}
      />
    : <img key={source} src={source} alt={alt} loading="lazy" onError={next} />
}

const pageDesignLabels: Record<string, string> = {
  home: 'Inicio',
  standard: 'Página de contenido',
  about: 'Nosotros',
  'why-choose-us': '¿Por qué elegirnos?',
  contact: 'Contacto',
  services: 'Servicios',
  projects: 'Trabajos realizados',
}

const pageDescriptions: Record<string, string> = {
  home: 'Portada, presentación de la empresa y servicios destacados.',
  standard: 'Página informativa con contenido y fotografía principal.',
  about: 'Historia, presentación, misión, visión y valores de MAGIE.',
  'why-choose-us': 'Beneficios, forma de trabajo y compromisos de MAGIE.',
  contact: 'Canales de contacto, ubicación y formulario de cotización.',
  services: 'Presentación del catálogo y categorías de servicios.',
  projects: 'Galería de trabajos, fotografías y resultados realizados.',
}

const pageCopyKeys: Record<string, string[]> = {
  home: ['intro', 'purposeIntro', 'missionText', 'visionText', 'projectText'],
  about: ['introText', 'bannerSubtitle', 'mission', 'vision'],
  'why-choose-us': ['intro', 'benefitsIntro', 'processIntro', 'ctaDescription'],
  contact: ['intro', 'sideDescription', 'formDescription'],
  services: ['heroSubtitle', 'catalogIntro', 'catalogDescription'],
  projects: ['intro'],
}

export function AdminPreviewCardCell({ collectionSlug, linkURL, rowData }: DefaultCellComponentProps) {
  const { isInDrawer, onSelect } = useListDrawerContext()
  const row = rowData as RecordValue
  const id = typeof row.id === 'string' || typeof row.id === 'number' ? row.id : undefined
  const href = linkURL || (id === undefined ? undefined : `/admin/collections/${collectionSlug}/${id}`)
  const design = textValue(row.pageDesign)
  const isHomePage = collectionSlug === 'pages' && design === 'home'
  const homeVideo = isHomePage ? relation(row.home)?.heroVideo : undefined
  const homeVideoId = relationId(homeVideo)
  const homeVideoURL = homeVideoFileUrl(relation(homeVideo)?.filename)
  const mediaRef = isHomePage ? undefined : collectionSlug === 'services'
    ? relationRef(row.coverImage) ?? relationRef(row.gallery)
    : collectionSlug === 'projects'
      ? relationRef(row.gallery)
      : relationRef(row.heroImage) ?? relationRef(row.image) ?? relationRef(row.gallery) ?? relationRef(row.coverImage)
  const serviceCategoryRef = collectionSlug === 'services' ? row.category : undefined
  const mediaObject = relation(mediaRef)
  const categoryObject = relation(serviceCategoryRef)
  const mediaId = relationId(mediaRef)
  const categoryId = relationId(serviceCategoryRef)
  const [loadedMedia, setLoadedMedia] = useState<RecordValue>()
  const [loadedCategory, setLoadedCategory] = useState<RecordValue>()
  const [loadedHomeVideo, setLoadedHomeVideo] = useState<RecordValue>()
  const homePreview = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoadedMedia(undefined)
    setLoadedCategory(undefined)
    setLoadedHomeVideo(undefined)

    const load = async (slug: string, relationID: string | number, setter: (value: RecordValue | undefined) => void) => {
      try {
        const response = await fetch(`/api/${slug}/${encodeURIComponent(String(relationID))}?depth=0`, {
          credentials: 'same-origin',
          signal: controller.signal,
        })
        if (!response.ok) return
        const doc = objectValue(await response.json())
        if (doc && !controller.signal.aborted) setter(doc)
      } catch {
        // Keep the card usable if an optional preview cannot be loaded.
      }
    }

    if (mediaId !== undefined && !textValue(mediaObject?.url) && !textValue(mediaObject?.thumbnailURL)) {
      void load('media', mediaId, setLoadedMedia)
    }
    if (categoryId !== undefined && !textValue(categoryObject?.name)) {
      void load('service-categories', categoryId, setLoadedCategory)
    }
    if (homeVideoId !== undefined && !homeVideoURL) {
      void load('home-videos', homeVideoId, setLoadedHomeVideo)
    }

    return () => controller.abort()
  }, [categoryId, categoryObject?.name, homeVideoId, homeVideoURL, mediaId, mediaObject?.thumbnailURL, mediaObject?.url])

  const media = mediaObject && (textValue(mediaObject.url) || textValue(mediaObject.thumbnailURL))
    ? mediaObject
    : loadedMedia || mediaObject
  const serviceCategory = categoryObject && textValue(categoryObject.name)
    ? categoryObject
    : loadedCategory || categoryObject
  const external = relation(row.externalMedia)
  const externalVideo = typeof external?.url === 'string' ? videoEmbed(external.url) : undefined
  const mediaSources = media ? uploadPreviewSources(media, 'media') : []
  const mediaURL = mediaSources[0] || ''
  const rawTitle = collectionSlug === 'service-categories' ? row.name
    : collectionSlug === 'media' ? row.alt || row.filename
    : row.title || row.filename || row.alt
  const title = textValue(rawTitle) || 'Contenido sin título'
  const pageGroupKeys: Record<string, string> = {
    home: 'home',
    about: 'about',
    'why-choose-us': 'whyChooseUs',
    contact: 'contact',
    services: 'servicesContent',
    projects: 'projectsContent',
  }
  const pageGroup = relation(row[pageGroupKeys[design] || ''])

  let description = ''
  let category = ''
  let provider = ''
  let previewURL = mediaURL
  let previewAlt = textValue(media?.alt) || title
  let isVideoFile = false
  let sources: string[] = mediaSources

  if (collectionSlug === 'external-media') {
    const url = textValue(row.url)
    const video = videoEmbed(url)
    provider = video?.label || 'Enlace multimedia'
    previewURL = video?.thumbnail || ''
    previewAlt = title
    description = url ? (() => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url } })() : ''
  } else if (collectionSlug === 'home-videos') {
    isVideoFile = true
    provider = 'Video de portada'
    sources = uploadPreviewSources({ ...row, thumbnailURL: undefined }, 'home-videos')
    previewURL = sources[0] || ''
    description = textValue(row.filename)
  } else if (collectionSlug === 'projects') {
    description = shorten(textValue(row.summary))
    if (!previewURL && externalVideo?.thumbnail) previewURL = externalVideo.thumbnail
    const gallery = Array.isArray(row.gallery) ? row.gallery.length : 0
    provider = gallery ? `${gallery} ${gallery === 1 ? 'foto' : 'fotos'}` : external ? 'Video o enlace' : ''
  } else if (collectionSlug === 'pages') {
    provider = pageDesignLabels[design] || 'Página del sitio'
    const groupCopy = (pageCopyKeys[design] || []).map((key) => textValue(pageGroup?.[key])).find(Boolean) || ''
    description = shorten(textValue(row.seoDescription) || textValue(row.content) || groupCopy || pageDescriptions[design] || 'Página del sitio MAGIE.')
    if (isHomePage) {
      previewURL = homeVideoURL || homeVideoFileUrl(loadedHomeVideo?.filename) || defaultHomeBannerVideo
      isVideoFile = true
    } else if (!previewURL && design === 'about') {
      previewURL = defaultAboutBannerImage
    } else if (!previewURL && design === 'contact') {
      previewURL = defaultContactBannerImage
    } else if (!previewURL && design === 'projects') {
      previewURL = defaultProjectsBannerImage
    }
  } else if (collectionSlug === 'service-categories') {
    description = shorten(textValue(row.description))
  } else if (collectionSlug === 'services') {
    category = textValue(serviceCategory?.name) || (row.category ? 'Categoría asignada' : '')
    description = shorten(textValue(row.summary))
  } else if (collectionSlug === 'media') {
    sources = [...(id !== undefined ? [`/api/media/${id}/thumbnail`] : []), ...uploadPreviewSources(row, 'media')]
    previewURL = sources[0] || ''
    previewAlt = textValue(row.alt) || textValue(row.filename) || title
    description = textValue(row.filename) === title ? '' : textValue(row.filename)
  }

  if (previewURL !== sources[0]) sources = previewURL ? [previewURL] : []
  const fileCollection = collectionSlug === 'media' || collectionSlug === 'home-videos'
  const playHomePreview = () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void homePreview.current?.play().catch(() => {})
    }
  }
  const pauseHomePreview = () => homePreview.current?.pause()
  const homePreviewEvents = isHomePage ? {
    onMouseEnter: playHomePreview,
    onMouseLeave: pauseHomePreview,
    onFocus: playHomePreview,
    onBlur: pauseHomePreview,
  } : undefined
  const card = (
    <span className={`magie-admin-card magie-admin-card--${collectionSlug}`}>
      <span className={`magie-admin-card__image${isVideoFile ? ' magie-admin-card__image--video' : ''}`}>
        <FilePreview
          key={sources.join('|')}
          sources={sources}
          alt={isHomePage ? `Vista previa de ${title}` : previewAlt}
          video={isVideoFile}
          unavailable={fileCollection ? 'Archivo no disponible' : provider || 'MAGIE'}
          homePreview={isHomePage ? homePreview : undefined}
        />
        {provider && <span className="magie-admin-card__badge">{provider}</span>}
      </span>
      <span className="magie-admin-card__copy">
        <span className="magie-admin-card__title" title={title}>{title}</span>
        {category && <span className="magie-admin-card__meta">{category}</span>}
        {description && <span className="magie-admin-card__description">{description}</span>}
      </span>
    </span>
  )

  if (isInDrawer && onSelect && id !== undefined) {
    return (
      <button
        className="magie-admin-card-link magie-admin-card-select"
        type="button"
        {...homePreviewEvents}
        onClick={() => onSelect({ collectionSlug, doc: rowData, docID: String(id) })}
      >
        {card}
      </button>
    )
  }

  return href ? <Link className="magie-admin-card-link" href={href} {...homePreviewEvents}>{card}</Link> : card
}
