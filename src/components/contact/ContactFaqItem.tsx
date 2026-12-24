'use client'

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { Plus } from 'lucide-react'

export default function ContactFaqItem({ question, children }: { question: ReactNode; children: ReactNode }) {
  const details = useRef<HTMLDetailsElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const animation = useRef<Animation | null>(null)
  const targetOpen = useRef(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const settle = () => {
      if (!preference.matches || !animation.current || !details.current) return
      animation.current.onfinish = null
      details.current.open = targetOpen.current
      animation.current.cancel()
      animation.current = null
    }
    preference.addEventListener('change', settle)
    return () => {
      preference.removeEventListener('change', settle)
      if (animation.current) {
        animation.current.onfinish = null
        animation.current.cancel()
      }
    }
  }, [])

  const toggle = (event: MouseEvent<HTMLElement>) => {
    const element = details.current
    const content = body.current
    if (!element || !content) return
    event.preventDefault()

    const opening = !(animation.current ? targetOpen.current : element.open)
    const height = element.open ? content.getBoundingClientRect().height : 0
    const opacity = element.open ? Number(getComputedStyle(content).opacity) : 0
    if (animation.current) {
      animation.current.onfinish = null
      animation.current.cancel()
      animation.current = null
    }
    targetOpen.current = opening
    setExpanded(opening)

    if (!content.animate) {
      element.open = opening
      return
    }

    // Keep the native details open until its closing transition finishes.
    element.open = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const frames = reducedMotion ? [
      { opacity },
      { opacity: opening ? 1 : 0 },
    ] : [
      // Reveal complete lines from the question down, rather than fading all text at once.
      { height: `${height}px`, opacity: 1 },
      { height: opening ? `${content.scrollHeight}px` : '0px', opacity: 1 },
    ]
    const transition = content.animate(frames, {
      duration: reducedMotion ? 140 : opening ? 650 : 450,
      easing: reducedMotion ? 'ease-out' : 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      fill: 'both',
    })
    animation.current = transition
    transition.onfinish = () => {
      element.open = opening
      animation.current = null
      transition.cancel()
    }
  }

  return (
    <details ref={details} className="contact-faq-item" data-expanded={expanded} onToggle={() => {
      if (!animation.current && details.current) setExpanded(details.current.open)
    }}>
      <summary className="contact-faq-question" onClick={toggle}>
        {question}<Plus aria-hidden="true" className="contact-faq-toggle" size={20} />
      </summary>
      <div ref={body} className="contact-faq-body">{children}</div>
    </details>
  )
}
