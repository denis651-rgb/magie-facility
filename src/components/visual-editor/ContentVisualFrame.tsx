'use client'
import type {ReactNode} from 'react'
import type {Page} from '@/payload-types'
import type {Locale} from '@/i18n/config'
import {useVisualPage} from './useVisualPage'
import {PageVisualContext} from './PageVisualContext'
import './visual-frame.css'
import './content-visual-frame.css'
export default function ContentVisualFrame({page:initialPage,locale,children}:{page:Page;locale:Locale;children:ReactNode}) {
  const editor=useVisualPage(initialPage)
  return <PageVisualContext.Provider value={{...editor,locale}}><div className={`why-visual-frame content-visual-frame${editor.editable ? ' is-editing' : ''}`}>{children}</div></PageVisualContext.Provider>
}
