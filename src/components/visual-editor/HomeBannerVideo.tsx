'use client'

import { useEffect, useState } from 'react'
import HeroVideo from '@/components/home/HeroVideo'
import { homeVideoFileUrl } from '@/lib/page-banner-media'
import BannerEditButton from './BannerEditButton'
import { usePageVisual } from './PageVisualContext'

export default function HomeBannerVideo() {
  const editor = usePageVisual()
  const selected = editor?.page.home?.[0]?.heroVideo
  const id = typeof selected === 'object' ? selected?.id : selected
  const [preview, setPreview] = useState<{ id: number; url: string }>()

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    fetch(`/api/home-videos/${id}?depth=0`, { signal: controller.signal }).then(async response => {
      if (!response.ok) return
      const video = await response.json()
      const url = homeVideoFileUrl(video.filename)
      if (url && !controller.signal.aborted) setPreview({ id, url })
    }).catch(() => { /* Keep the default video while the selected file is unavailable. */ })
    return () => controller.abort()
  }, [id])

  const src = preview && preview.id === id ? preview.url : undefined
  return (
    <>
      <HeroVideo key={src} src={src} />
      {editor?.editable && (
        <BannerEditButton
          label="Cambiar video del banner"
          onClick={() => editor.send({ type: 'field', path: 'home.0.heroVideo' })}
        />
      )}
    </>
  )
}
