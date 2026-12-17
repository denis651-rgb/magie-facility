'use client'

import { CheckboxField, useDocumentDrawerContext, useDocumentInfo, useField } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import type { CheckboxFieldClientComponent } from 'payload'
import { useEffect, useRef } from 'react'

const KeepInLibraryField: CheckboxFieldClientComponent = (props) => {
  const { id } = useDocumentInfo()
  const { drawerSlug } = useDocumentDrawerContext()
  const pathname = usePathname()
  const { setValue, value } = useField<boolean>({ path: props.path })
  const initialized = useRef(false)
  const libraryView = /\/collections\/(media|home-videos)(\/|$)/.test(pathname || '')

  useEffect(() => {
    if (!id && drawerSlug && !libraryView && value !== undefined && !initialized.current) {
      initialized.current = true
      setValue(false, true)
    }
  }, [drawerSlug, id, libraryView, setValue, value])

  return <CheckboxField {...props} />
}

export default KeepInLibraryField
