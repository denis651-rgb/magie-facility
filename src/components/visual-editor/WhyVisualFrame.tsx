'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Page } from '@/payload-types'
import { visualChannel } from '@/lib/visual-editor'
import WhyChooseUsView, { type WhyViewProps } from '@/components/why-choose-us/WhyChooseUsView'
import './visual-frame.css'

export default function WhyVisualFrame(props: WhyViewProps) {
  const [page, setPage] = useState(props.page)
  const [editable, setEditable] = useState(true)
  const [imageURL, setImageURL] = useState<string>()
  const send = useCallback((data: Record<string, unknown>) => {
    if (window.parent !== window) window.parent.postMessage({channel: visualChannel, ...data}, window.location.origin)
  }, [])

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.channel !== visualChannel) return
      if (event.data.type === 'state' && event.data.page?.id === props.page.id) {
        setPage(previous => ({...previous, ...event.data.page} as Page))
        setEditable(event.data.editable === true)
      }
    }
    // Preview links never navigate away or open WhatsApp while editing.
    function preventNavigation(event: MouseEvent) {
      const target = event.target as Element | null
      if (target?.closest('a')) event.preventDefault()
    }
    function preventSubmission(event: Event) { event.preventDefault() }
    window.addEventListener('message', receive)
    document.addEventListener('click', preventNavigation, true)
    document.addEventListener('submit', preventSubmission, true)
    send({type: 'ready'})
    return () => {
      window.removeEventListener('message', receive)
      document.removeEventListener('click', preventNavigation, true)
      document.removeEventListener('submit', preventSubmission, true)
    }
  }, [props.page.id, send])

  const mediaID = typeof page.heroImage === 'object' ? page.heroImage?.id : page.heroImage
  useEffect(() => {
    setImageURL(undefined)
    if (!mediaID) return
    const controller = new AbortController()
    // The normal public image endpoint intentionally does not expose unpublished images.
    // Here the authenticated media API supplies the draft selection for the preview only.
    fetch(`/api/media/${mediaID}?depth=0`, {signal: controller.signal}).then(async response => {
      if (!response.ok) return
      const media = await response.json()
      if (typeof media.url !== 'string' || !media.url) return
      const url = new URL(media.url, window.location.origin)
      if (url.origin === window.location.origin) setImageURL(url.href)
    }).catch(() => { /* Aborted or unavailable: keep the image-pending placeholder. */ })
    return () => controller.abort()
  }, [mediaID])

  return <div className={editable ? 'why-visual-frame is-editing' : 'why-visual-frame'}>
    <WhyChooseUsView {...props} page={page} controls={{
      editable, imageURL,
      onChange: (path, value) => send({type: 'change', path, value}),
      onImage: () => send({type: 'image'}),
    }} />
  </div>
}
