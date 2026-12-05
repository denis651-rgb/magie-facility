'use client'

import {useCallback,useEffect,useState} from 'react'
import type {Page} from '@/payload-types'
import {visualChannel} from '@/lib/visual-editor'
import {isRecordAdminHref} from '@/lib/record-visual-editor'

export function useVisualPage(initialPage: Page) {
  const [page,setPage] = useState(initialPage)
  const [editable,setEditable] = useState(true)
  const send = useCallback((data: Record<string,unknown>) => {
    if (window.parent !== window) window.parent.postMessage({channel:visualChannel,...data},window.location.origin)
  },[])

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.channel !== visualChannel) return
      if (event.data.type === 'connect') { send({type:'ready'}); return }
      if (event.data.type === 'state' && event.data.page?.id === initialPage.id) {
        setPage(previous => ({...previous,...event.data.page} as Page))
        setEditable(event.data.editable === true)
      }
    }
    function preventNavigation(event: MouseEvent) {
      const link=(event.target as Element | null)?.closest('a')
      if(link?.hasAttribute('data-visual-admin-link') && isRecordAdminHref(link.getAttribute('href')))return
      if (link) event.preventDefault()
    }
    function preventSubmission(event: Event) { event.preventDefault() }
    window.addEventListener('message',receive)
    document.addEventListener('click',preventNavigation,true)
    document.addEventListener('submit',preventSubmission,true)
    send({type:'ready'})
    return () => {
      window.removeEventListener('message',receive)
      document.removeEventListener('click',preventNavigation,true)
      document.removeEventListener('submit',preventSubmission,true)
    }
  },[initialPage.id,send])

  return {page,editable,send}
}
