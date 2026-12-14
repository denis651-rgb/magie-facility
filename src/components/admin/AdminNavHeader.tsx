'use client'

import { Link, useNav } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'

import { adminLogo } from '@/components/layout/AdminBrand'

// Payload can remount the navigation when moving between admin views.
let sidebarScrollTop = 0

export default function AdminNavHeader() {
  const pathname = usePathname()
  const { setNavOpen } = useNav()
  const headerRef = useRef<HTMLDivElement>(null)
  const isDashboard = pathname === '/admin' || pathname === '/admin/'

  useLayoutEffect(() => {
    const sidebar = headerRef.current?.closest<HTMLElement>('.nav__scroll')
    if (!sidebar) return

    const position = sidebarScrollTop
    let restored = false
    const rememberPosition = () => {
      if (restored) sidebarScrollTop = sidebar.scrollTop
    }
    const rememberBeforeNavigation = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        sidebarScrollTop = sidebar.scrollTop
      }
    }

    sidebar.scrollTop = position
    // Restore again after Next.js has applied its route scroll/focus handling.
    const frame = requestAnimationFrame(() => {
      sidebar.scrollTop = position
      restored = true
    })
    sidebar.addEventListener('scroll', rememberPosition, { passive: true })
    sidebar.addEventListener('click', rememberBeforeNavigation, true)
    return () => {
      cancelAnimationFrame(frame)
      sidebar.removeEventListener('scroll', rememberPosition)
      sidebar.removeEventListener('click', rememberBeforeNavigation, true)
    }
  }, [pathname])

  return (
    <div ref={headerRef} className="magie-admin-nav">
      <div className="magie-admin-nav__brand">
        <img src={adminLogo} alt="" width={43} height={43} />
        <span><strong>MAGIE</strong><span>Gestión del sitio web</span></span>
      </div>
      <Link
        href="/admin"
        className="magie-admin-nav__home"
        aria-current={isDashboard ? 'page' : undefined}
        onClick={() => {
          // On desktop keep the sidebar open; on small screens reveal the content.
          if (window.matchMedia('(max-width: 767px)').matches) setNavOpen(false)
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
        </svg>
        Inicio del panel
      </Link>
    </div>
  )
}
