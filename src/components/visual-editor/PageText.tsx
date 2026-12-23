'use client'
import {createElement} from 'react'
import InlineVisualText,{type VisualTextTag} from './InlineVisualText'
import {pageTextValue,usePageVisual} from './PageVisualContext'
import {isHomeTextPath} from '@/lib/home-content'
import {isRemainingTextPath} from '@/lib/remaining-visual-editor'
import {isNativeHomePath} from '@/lib/home-visual-editor'
import './page-text.css'

export default function PageText({path,value,fallback,label,as='span',className,id,multiline,headline=false,reveal}:{path:string;value:string;fallback?:string;label?:string;as?:VisualTextTag;className?:string;id?:string;multiline?:boolean;headline?:boolean;reveal?:'up'|'fade'|'after-title'}) {
  const editor=usePageVisual()
  const saved=editor ? pageTextValue(editor.page,path) : undefined
  const text=typeof saved==='string' ? saved || fallback || '' : value
  const classes=['page-visual-text',className].filter(Boolean).join(' ')
  const allowed=editor?.page.pageDesign==='home' ? isHomeTextPath(path) || isNativeHomePath(path,editor.page) : isRemainingTextPath(String(editor?.page.pageDesign),path)
  if (editor?.editable && allowed) return <InlineVisualText {...{path,label:label || path,as,id,multiline}} value={text} emptyFallback={fallback} className={classes} editable onChange={(path,value)=>editor.send({type:'change',path,value})} />
  const split=headline ? text.lastIndexOf('. ') : -1
  return createElement(as,{id,className:classes,'data-site-reveal':editor?undefined:reveal},headline ? <><span>{split>0 ? text.slice(0,split+1) : text}</span>{split>0 && <em>{text.slice(split+2)}</em>}</> : text)
}
