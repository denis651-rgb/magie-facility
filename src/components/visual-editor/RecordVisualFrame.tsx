'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type {
  Media,
  Page,
  Project,
  Service,
  ServiceCategory,
  ExternalMedia,
} from '@/payload-types'
import type { Locale } from '@/i18n/config'
import type { RecordKind, VisualRecord } from '@/lib/record-visual-editor'
import { recordCollections } from '@/lib/record-visual-editor'
import { visualChannel } from '@/lib/visual-editor'
import ServiceDetailView from '@/components/services/ServiceDetailView'
import ProjectCardView, {
  type ProjectCardLabels,
} from '@/components/portfolio/ProjectCardView'
import StandardPageView from '@/components/layout/StandardPageView'
import type { RecordControls } from './RecordText'
import './visual-frame.css'
import './record-visual-frame.css'

export default function RecordVisualFrame({
  kind,
  record: initial,
  locale,
  whatsapp,
  catalogPath,
  projectLabels,
  catalog,
}: {
  kind: RecordKind
  record: VisualRecord
  locale: Locale
  whatsapp: string
  catalogPath: string
  projectLabels?: ProjectCardLabels
  catalog?: ReactNode
}) {
  const [record, setRecord] = useState(initial),
    [editable, setEditable] = useState(true)
  const [media, setMedia] = useState<Record<number, Media>>({})
  const [services, setServices] = useState<Record<number, Service>>({})
  const [category, setCategory] = useState<ServiceCategory>()
  const [external, setExternal] = useState<Record<number, ExternalMedia>>({})
  const collection = recordCollections[kind]
  const send = useCallback((message: Record<string, unknown>) => {
    if (window.parent !== window)
      window.parent.postMessage(
        { channel: visualChannel, ...message },
        window.location.origin,
      )
  }, [])
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        event.data?.channel !== visualChannel
      )
        return
      if (event.data.type === 'connect') {
        send({ type: 'ready' })
        return
      }
      if (
        event.data.type === 'record-state' &&
        event.data.collection === collection &&
        event.data.record?.id === initial.id
      ) {
        setRecord((previous) => ({ ...previous, ...event.data.record }))
        setEditable(event.data.editable === true)
      }
    }
    const stopLink = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest('a')) event.preventDefault()
    }
    const stopSubmit = (event: Event) => event.preventDefault()
    window.addEventListener('message', receive)
    document.addEventListener('click', stopLink, true)
    document.addEventListener('submit', stopSubmit, true)
    send({ type: 'ready' })
    return () => {
      window.removeEventListener('message', receive)
      document.removeEventListener('click', stopLink, true)
      document.removeEventListener('submit', stopSubmit, true)
    }
  }, [collection, initial.id, send])
  const raw = record as Service & Project & Page
  const mediaIDs = [raw.coverImage, raw.heroImage, ...(raw.gallery || [])]
    .map((value) => (typeof value === 'object' ? value?.id : value))
    .filter((id): id is number => Number.isSafeInteger(id) && Number(id) > 0)
    .join(',')
  const serviceIDs = (
    kind === 'project' ? (record as Project).services || [] : []
  )
    .map((value) => (typeof value === 'object' ? value.id : value))
    .join(',')
  const categoryID =
    kind === 'service'
      ? typeof raw.category === 'object'
        ? raw.category?.id
        : raw.category
      : undefined
  const externalIDs = (raw.externalMedia || [])
    .map((value) => (typeof value === 'object' ? value.id : value))
    .join(',')
  useEffect(() => {
    const abort = new AbortController()
    async function load() {
      const entries = await Promise.all(
        [...new Set(mediaIDs.split(',').filter(Boolean))].map(async (id) => {
          const response = await fetch(`/api/media/${id}?depth=0`, {
            signal: abort.signal,
          })
          if (!response.ok) return
          const doc = await response.json()
          if (
            typeof doc.url === 'string' &&
            new URL(doc.url, window.location.origin).origin ===
              window.location.origin
          )
            return [Number(id), doc] as const
        }),
      )
      if (!abort.signal.aborted)
        setMedia(
          Object.fromEntries(entries.filter((entry) => entry !== undefined)),
        )
    }
    void load().catch(() => {})
    return () => abort.abort()
  }, [mediaIDs])
  useEffect(() => {
    const abort = new AbortController()
    async function load() {
      const entries = await Promise.all(
        serviceIDs
          .split(',')
          .filter((id) => /^[1-9]\d*$/.test(id))
          .map(async (id) => {
            const response = await fetch(
              `/api/services/${id}?locale=${locale}&depth=0`,
              { signal: abort.signal },
            )
            return response.ok
              ? ([Number(id), await response.json()] as const)
              : undefined
          }),
      )
      if (!abort.signal.aborted)
        setServices(
          Object.fromEntries(entries.filter((entry) => entry !== undefined)),
        )
    }
    void load().catch(() => {})
    return () => abort.abort()
  }, [serviceIDs, locale])
  useEffect(() => {
    const abort = new AbortController()
    setCategory(undefined)
    if (categoryID)
      void fetch(
        `/api/service-categories/${categoryID}?locale=${locale}&depth=0`,
        { signal: abort.signal },
      )
        .then(async (response) => {
          if (response.ok) {
            const doc = await response.json()
            if (!abort.signal.aborted) setCategory(doc)
          }
        })
        .catch(() => {})
    return () => abort.abort()
  }, [categoryID, locale])
  useEffect(() => {
    const abort = new AbortController()
    async function load() {
      const entries = await Promise.all(
        externalIDs
          .split(',')
          .filter((id) => /^[1-9]\d*$/.test(id))
          .map(async (id) => {
            const response = await fetch(
              `/api/external-media/${id}?locale=${locale}&depth=0`,
              { signal: abort.signal },
            )
            return response.ok
              ? ([Number(id), await response.json()] as const)
              : undefined
          }),
      )
      if (!abort.signal.aborted)
        setExternal(
          Object.fromEntries(entries.filter((entry) => entry !== undefined)),
        )
    }
    void load().catch(() => {})
    return () => abort.abort()
  }, [externalIDs, locale])
  const resolve = (value: number | Media | null | undefined) => {
    const id = typeof value === 'object' ? value?.id : value
    return id ? media[id] || value : value
  }
  const hydrated = {
    ...record,
    coverImage: resolve(raw.coverImage),
    heroImage: resolve(raw.heroImage),
    gallery: raw.gallery?.map(resolve),
    category: category || raw.category,
    externalMedia: raw.externalMedia?.map(
      (value) =>
        external[typeof value === 'object' ? value.id : value] || value,
    ),
    ...(kind === 'project'
      ? {
          services: (record as Project).services?.map(
            (value) =>
              services[typeof value === 'object' ? value.id : value] || value,
          ),
        }
      : {}),
  }
  const controls: RecordControls = {
    editable,
    change: (path, value) => send({ type: 'change', path, value }),
    field: (path) => send({ type: 'field', path }),
  }
  return (
    <div
      className={`why-visual-frame record-visual-frame${editable ? ' is-editing' : ''}`}
    >
      {kind === 'service' ? (
        <ServiceDetailView
          service={hydrated as Service}
          locale={locale}
          company={{ whatsapp }}
          catalogPath={catalogPath}
          controls={controls}
        />
      ) : kind === 'project' ? (
        <main className="portfolio-shell">
          <div className="portfolio-page">
            <ProjectCardView
              project={hydrated as Project}
              locale={locale}
              whatsapp={whatsapp}
              labels={projectLabels!}
              controls={controls}
            />
          </div>
        </main>
      ) : (
        <StandardPageView
          page={hydrated as Page}
          locale={locale}
          controls={controls}
          catalog={catalog}
        />
      )}
    </div>
  )
}
