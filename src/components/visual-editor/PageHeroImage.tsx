'use client'
import {useEffect,useState} from 'react'
import type {ComponentProps} from 'react'
import type {Media} from '@/payload-types'
import PublicImage from '@/components/layout/PublicImage'
import {usePageVisual} from './PageVisualContext'
export function PageImageButton() {
  const editor=usePageVisual()
  return editor?.editable ? <button type="button" className="why-edit-image" onClick={()=>editor.send({type:'image',path:'heroImage'})}>Cambiar imagen de portada</button> : null
}
export default function PageHeroImage({editButton=true,...props}:ComponentProps<typeof PublicImage> & {editButton?:boolean}) {
  const editor=usePageVisual()
  const [media,setMedia]=useState<Media>()
  const image=editor?.page.heroImage
  const id=typeof image==='object' ? image?.id : image
  useEffect(()=>{
    if (!editor || !id) { setMedia(undefined); return }
    const abort=new AbortController()
    setMedia(undefined)
    fetch(`/api/media/${id}?depth=0`,{signal:abort.signal}).then(async response=>{
      if (!response.ok) return
      const data=await response.json()
      if (typeof data.url==='string' && new URL(data.url,window.location.origin).origin===window.location.origin) setMedia(data)
    }).catch(()=>{})
    return ()=>abort.abort()
  },[id,Boolean(editor)])
  if (!editor) return <PublicImage {...props}/>
  return <div className="page-visual-image">
    {media?.url ? <PublicImage {...props} src={media.url} style={{...props.style,objectPosition:`${media.focalX ?? 50}% ${media.focalY ?? 50}%`}}/> : props.src && !id ? <PublicImage {...props}/> : null}
    {editButton && <PageImageButton/>}
  </div>
}
