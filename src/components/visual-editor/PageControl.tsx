'use client'

import { usePageVisual } from './PageVisualContext'
import { isRecordAdminHref } from '@/lib/record-visual-editor'
import './record-text.css'

export default function PageControl({
  collection,
  id,
  label,
  path,
}: {
  collection?: 'services' | 'projects' | 'pages' | 'service-categories'
  id?: number
  label: string
  path?: string
}) {
  const editor = usePageVisual()
  if (!editor?.editable) return null
  if (path === 'servicesContent' && editor.page.pageDesign !== 'services')
    return null
  if (path === 'projectsContent' && editor.page.pageDesign !== 'projects')
    return null
  if (!path) {
    const href = `/admin/collections/${collection}/${id}?locale=${editor.locale || 'es'}`
    return isRecordAdminHref(href) ? (
      <a
        className="record-edit-control"
        data-visual-admin-link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label} ↗
      </a>
    ) : null
  }
  return (
    <button
      type="button"
      className="record-edit-control"
      onClick={() => editor.send({ type: 'field', path })}
    >
      {label}
    </button>
  )
}
