'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { CalendarDays, Car, Check, ClipboardCheck, FileText, House } from 'lucide-react'
import type { ContactCopy } from '@/i18n/contact-messages'
import ContactText, { type ContactVisualControls } from './ContactText'
import './contact-visit.css'

export default function ContactVisit({
  copy,
  controls,
}: {
  copy: ContactCopy
  controls?: ContactVisualControls
}) {
  const titleID = useId()
  const block = useRef<HTMLElement>(null)
  const [started, setStarted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const animate = !controls

  useEffect(() => {
    if (!animate || !block.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.isIntersecting) setStarted(true)
      },
      { threshold: 0.75 },
    )
    observer.observe(block.current.querySelector('.contact-visit-route') || block.current)
    const visibility = () => setPageVisible(!document.hidden)
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [animate])

  const steps = [
    { field: 'visitStepContact', label: 'Paso 1: coordinar la visita', Icon: CalendarDays },
    { field: 'visitStepReview', label: 'Paso 2: revisar el espacio', Icon: ClipboardCheck },
    { field: 'visitStepQuote', label: 'Paso 3: preparar la cotización', Icon: FileText },
  ] as const

  return (
    <section
      ref={block}
      className="contact-visit"
      aria-labelledby={titleID}
      data-motion={animate}
      data-started={started}
      data-visible={visible && pageVisible}
    >
      <ContactText
        field="visitTitle"
        value={copy.visitTitle}
        label="Título del bloque de visita"
        as="h3"
        id={titleID}
        controls={controls}
      />
      <ContactText
        field="visitDescription"
        value={copy.visitDescription}
        label="Explicación de la visita"
        as="p"
        className="contact-visit-description"
        controls={controls}
      />
      <div className="contact-visit-route" aria-hidden="true">
        <span className="contact-visit-road" />
        <span className="contact-visit-vehicle">
          <span className="contact-visit-vehicle-mark">
            <Car size={34} strokeWidth={1.8} />
            <span>MAGIE</span>
          </span>
        </span>
        <span className="contact-visit-home">
          <House size={34} strokeWidth={1.8} />
          <span className="contact-visit-arrived">
            <Check size={14} strokeWidth={2.5} />
          </span>
        </span>
      </div>
      <ol className="contact-visit-steps">
        {steps.map(({ field, label, Icon }) => (
          <li key={field}>
            <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
            <ContactText field={field} value={copy[field]} label={label} controls={controls} />
          </li>
        ))}
      </ol>
    </section>
  )
}
