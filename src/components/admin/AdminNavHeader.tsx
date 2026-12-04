'use client'

import { Link, useNav } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

import { adminLogo } from '@/components/layout/AdminBrand'

export default function AdminNavHeader() {
  const pathname = usePathname()
  const { setNavOpen } = useNav()
  const isDashboard = pathname === '/admin' || pathname === '/admin/'

  return (
    <div className="magie-admin-nav">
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
