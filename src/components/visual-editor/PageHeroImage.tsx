'use client'
import {useEffect,useState} from 'react'
import type {ComponentProps} from 'react'
import type {Media} from '@/payload-types'
import PublicImage from '@/components/layout/PublicImage'
import {usePageVisual} from './PageVisualContext'
import BannerEditButton from './BannerEditButton'
type PageImagePath = 'heroImage' | 'servicesContent.presentationImage'

export function PageImageButton({path = 'heroImage'}: {path?: PageImagePath} = {}) {
  const editor=usePageVisual()
  if (!editor?.editable) return null
  const openImage = () => editor.send({ type: 'image', path })
  return path === 'heroImage'
    ? <BannerEditButton label="Cambiar fotografía del banner" onClick={openImage} />
    : <button type="button" className="why-edit-image" onClick={openImage}>Cambiar imagen</button>
}
export default function PageHeroImage({editButton=true,path='heroImage',...props}:ComponentProps<typeof PublicImage> & {editButton?:boolean; path?: PageImagePath}) {
  const editor=usePageVisual()
  const [media,setMedia]=useState<Media>()
  const image=path === 'heroImage' ? editor?.page.heroImage : editor?.page.servicesContent?.presentationImage
  const id=typeof image==='object' ? image?.id : image
  const locale = editor?.locale
  useEffect(()=>{
    if (!locale || !id) { setMedia(undefined); return }
    const abort=new AbortController()
    setMedia(undefined)
    fetch(`/api/media/${id}?depth=0&locale=${locale}`,{signal:abort.signal}).then(async response=>{
      if (!response.ok) return
      const data=await response.json()
      if (!abort.signal.aborted && typeof data.url==='string' && new URL(data.url,window.location.origin).origin===window.location.origin) setMedia(data)
    }).catch(()=>{})
    return ()=>abort.abort()
  },[id,locale])
  if (!editor) return <PublicImage {...props}/>
  if (path !== 'heroImage' && !props.src && !id && !editor.editable) return null
  return <div className="page-visual-image">
    {media?.id === id && media?.url ? <PublicImage {...props} src={media.url} alt={path === 'heroImage' ? props.alt : media.alt} desktopFraming={path === 'heroImage' ? media : undefined} style={{...props.style,objectPosition:`${media.focalX ?? 50}% ${media.focalY ?? 50}%`}}/> : props.src && !id ? <PublicImage {...props}/> : null}
    {editButton && <PageImageButton path={path}/>}
  </div>
}
