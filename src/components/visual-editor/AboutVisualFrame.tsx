'use client'

import {useEffect, useState} from 'react'
import type {Media} from '@/payload-types'
import AboutPageView, {type AboutViewProps} from '@/components/about/AboutPageView'
import {useVisualPage} from './useVisualPage'
import './visual-frame.css'
import './about-visual-frame.css'

export default function AboutVisualFrame(props: AboutViewProps) {
  const {page,editable,send} = useVisualPage(props.page)
  const [images,setImages] = useState<Record<string, Media>>({})
  const imageFields = {heroImage:page.heroImage,'about.firstImage':page.about?.firstImage,'about.secondImage':page.about?.secondImage}
  const imageKey = Object.values(imageFields).map(value => typeof value === 'object' ? value?.id : value).join('|')
  useEffect(() => {
    const controller = new AbortController()
    setImages({})
    for (const [path,value] of Object.entries(imageFields)) {
      const id = typeof value === 'object' ? value?.id : value
      if (!id) continue
      fetch(`/api/media/${id}?depth=0`,{signal:controller.signal}).then(async response => {
        if (!response.ok) return
        const media = await response.json()
        if (typeof media.url !== 'string' || !media.url) return
        const url = new URL(media.url,window.location.origin)
        if (url.origin === window.location.origin && !controller.signal.aborted) setImages(previous => ({...previous,[path]:media}))
      }).catch(() => { /* Keep the pending image when unavailable or superseded. */ })
    }
    return () => controller.abort()
  },[imageKey])
  return <div className={`why-visual-frame about-visual-frame${editable ? ' is-editing' : ''}`}>
    <AboutPageView {...props} page={page} controls={{
      editable, images,
      onChange: (path, value) => send({type:'change',path,value}),
      onImage: path => send({type:'image',path}),
      onMedia: () => send({type:'field',path:'about.introMedia'}),
    }} />
  </div>
}
