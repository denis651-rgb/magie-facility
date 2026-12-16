'use client'

import {useField} from '@payloadcms/ui'
import type {JSONFieldClientComponent} from 'payload'
import {aboutMultilineFields, aboutSectionCopyLabels, cleanAboutSectionCopy} from '@/lib/about-visual-editor'
import '@/components/visual-editor/content-visual-frame.css'

const AboutSectionCopyField: JSONFieldClientComponent = ({path, readOnly}) => {
  const {value, setValue, disabled} = useField<unknown>({path})
  const copy = cleanAboutSectionCopy(value)

  return (
    <details className="home-content-fields">
      <summary>Textos de las secciones</summary>
      {Object.entries(aboutSectionCopyLabels).map(([key, label]) => {
        const Control = aboutMultilineFields.has(key) ? 'textarea' : 'input'
        return (
          <label key={key}>
            {label}
            <Control value={copy[key] ?? ''} readOnly={readOnly || disabled}
              onChange={event => setValue({...copy, [key]: event.target.value})} />
          </label>
        )
      })}
    </details>
  )
}

export default AboutSectionCopyField
