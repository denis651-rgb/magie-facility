'use client'

import { useEffect, useState } from 'react'
import {useVisualPage} from './useVisualPage'
import type {Media} from '@/payload-types'
import WhyChooseUsView, { type WhyViewProps } from '@/components/why-choose-us/WhyChooseUsView'
import './visual-frame.css'

export default function WhyVisualFrame(props: WhyViewProps) {
  const {page,editable,send} = useVisualPage(props.page)
  const [imageURL,setImageURL] = useState<string>()
  const [image,setImage] = useState<Media>()

  const mediaID = typeof page.heroImage === 'object' ? page.heroImage?.id : page.heroImage
  useEffect(() => {
    setImageURL(undefined)
    setImage(undefined)
    if (!mediaID) return
    const controller = new AbortController()
    // The normal public image endpoint intentionally does not expose unpublished images.
    // Here the authenticated media API supplies the draft selection for the preview only.
    fetch(`/api/media/${mediaID}?depth=0`, {signal: controller.signal}).then(async response => {
      if (!response.ok) return
      const media = await response.json()
      if (typeof media.url !== 'string' || !media.url) return
      const url = new URL(media.url, window.location.origin)
      if (url.origin === window.location.origin) {
        setImageURL(url.href)
        setImage(media)
      }
    }).catch(() => { /* Aborted or unavailable: keep the image-pending placeholder. */ })
    return () => controller.abort()
  }, [mediaID])

  return <div className={editable ? 'why-visual-frame is-editing' : 'why-visual-frame'}>
    <WhyChooseUsView {...props} page={page} controls={{
      editable, imageURL, image,
      onChange: (path, value) => send({type: 'change', path, value}),
      onImage: () => send({type: 'image'}),
    }} />
  </div>
}
