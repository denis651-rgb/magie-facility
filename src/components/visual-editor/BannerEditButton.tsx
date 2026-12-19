'use client'

import { useLayoutEffect, useRef } from 'react'

export default function BannerEditButton({ label, onClick }: {
  label: string
  onClick: () => void
}) {
  const button = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const banner = button.current?.parentElement
    const header = document.querySelector('.public-header')
    if (!banner || !header) return

    const alignBelowHeader = () => {
      banner.style.setProperty('--visual-header-height', `${header.getBoundingClientRect().height}px`)
    }
    alignBelowHeader()
    const observer = new ResizeObserver(alignBelowHeader)
    observer.observe(header)
    return () => {
      observer.disconnect()
      banner.style.removeProperty('--visual-header-height')
    }
  }, [])

  return (
    <button ref={button} type="button" className="why-edit-image visual-banner-edit" onClick={onClick}>
      {label}
    </button>
  )
}
