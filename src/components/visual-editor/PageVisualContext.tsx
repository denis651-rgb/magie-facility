'use client'
import {createContext,useContext} from 'react'
import type {Page} from '@/payload-types'
import type {Locale} from '@/i18n/config'
export const PageVisualContext=createContext<{page:Page;editable:boolean;locale?:Locale;send:(value:Record<string,unknown>)=>void}|null>(null)
export const usePageVisual=()=>useContext(PageVisualContext)
export function pageTextValue(page:Page,path:string):unknown {
  if (path.startsWith('homeContent.')) return (page.homeContent as Record<string,unknown>|null)?.[path.slice(12)]
  return path.split('.').reduce<unknown>((value,key)=>value && typeof value==='object' ? (value as Record<string,unknown>)[key] : undefined,page)
}
