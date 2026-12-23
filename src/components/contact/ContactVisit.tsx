'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Check, House, Pause, Play } from 'lucide-react'
import type { ContactCopy } from '@/i18n/contact-messages'
import type { Locale } from '@/i18n/config'
import { contactVisitMessages } from '@/i18n/contact-visit-messages'
import { contactVisitEnd, contactVisitRoute as visitRoute, contactVisitStart } from '@/lib/contact-visit-route'
import ContactText, { type ContactVisualControls } from './ContactText'
import './contact-visit.css'

export default function ContactVisit({ copy, locale, controls }: {
  copy: ContactCopy
  locale: Locale
  controls?: ContactVisualControls
}) {
  const titleID = useId()
  const story = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [paused, setPaused] = useState(false)
  const [completed, setCompleted] = useState(false)
  const animate = motionAllowed && !controls
  const scene = contactVisitMessages[locale]

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotionAllowed(!preference.matches && 'IntersectionObserver' in window)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!animate || !story.current) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.5 },
    )
    observer.observe(story.current)
    const visibility = () => setPageVisible(!document.hidden)
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [animate])

  useEffect(() => {
    if (!animate || !story.current) return
    const root = story.current
    const messages = root.querySelectorAll<HTMLLIElement>('.visit-message:not(.visit-arrival)')
    const route = root.querySelector<SVGPathElement>('.visit-route')!
    const car = root.querySelector<SVGGElement>('.visit-car')!
    const arrival = root.querySelector('.visit-arrival')!
    const marker = root.querySelector('.visit-destination')!
    const homeGlow = root.querySelector('.visit-home-glow')!
    const homeFace = root.querySelector('.visit-home-face')!
    const homeIcon = root.querySelector('.visit-home-icon')!
    const distance = route.getTotalLength()
    const trip = { progress: 0 }
    const drive = () => {
      const at = trip.progress * distance
      const point = route.getPointAtLength(at)
      const next = route.getPointAtLength(Math.min(at + 1, distance))
      const previous = route.getPointAtLength(Math.max(at - 1, 0))
      const angle = Math.atan2(next.y - previous.y, next.x - previous.x) * 180 / Math.PI
      car.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`)
    }

    const context = gsap.context(() => {
      const sequence = gsap.timeline({
        paused: true,
        onStart: () => { trip.progress = 0; drive() },
        onComplete: () => setCompleted(true),
      })
      timeline.current = sequence
      gsap.set(messages, { opacity: 0, y: 8 })
      gsap.set(arrival, { opacity: 0, y: 6 })
      gsap.set(marker, { opacity: 0 })
      gsap.set(homeGlow, { opacity: 0 })
      gsap.set(homeFace, { fill: '#164f45' })
      gsap.set(homeIcon, { color: '#fff' })
      gsap.set(route, { strokeDasharray: '1', strokeDashoffset: 1 })
      drive()

      messages.forEach((message, index) => {
        sequence.to(message, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' })
        if (index === messages.length - 1) {
          sequence.to(message, { opacity: 1, duration: 3.5 })
        } else {
          sequence.to(message, { opacity: 0, y: -6, duration: 0.2, ease: 'power1.in' }, '+=2.5')
        }
      })
      sequence.to(trip, { progress: 1, duration: 6, ease: 'power1.inOut', onUpdate: drive })
        .to(route, { strokeDashoffset: 0, duration: 6, ease: 'power1.inOut' }, '<')
        .to(messages[messages.length - 1], { opacity: 0, duration: 0.2 })
        .to(arrival, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '<')
        // Allow two seconds to read the arrival message before lighting the home.
        .to(homeGlow, { opacity: 0.65, duration: 0.6, ease: 'power2.out' }, '+=2')
        .to(homeFace, { fill: '#dceca8', duration: 0.6 }, '<')
        .to(homeIcon, { color: '#164f45', duration: 0.6 }, '<')
        .to(marker, { opacity: 1, duration: 0.35, ease: 'power2.out' }, '<')
    }, root)

    setCompleted(false)
    return () => {
      context.revert()
      car.setAttribute('transform', `translate(${contactVisitEnd.join(' ')}) rotate(-99)`)
      timeline.current = null
    }
  }, [animate, locale])

  useEffect(() => {
    timeline.current?.paused(!visible || !pageVisible || paused)
  }, [animate, visible, pageVisible, paused, locale])

  return (
    <section id="visita" className="contact-visit" aria-labelledby={titleID} data-motion={animate}>
      <div ref={story} className="visit-story" role="group" aria-label={scene.summary}>
        <ol className="visit-conversation" aria-label={scene.conversation}>
          {scene.messages.map((message, index) => (
            <li className={`visit-message ${index % 2 === 0 ? 'visit-message--client' : 'visit-message--magie'}`} key={index}>
              <strong>{index % 2 === 0 ? scene.home : 'MAGIE'}</strong>
              <p>{message}</p>
            </li>
          ))}
          <li className="visit-message visit-message--magie visit-arrival">
            <strong>MAGIE</strong><p>{scene.arrival}</p>
          </li>
        </ol>
        <div className="visit-neighborhood">
          <img className="visit-neighborhood-image" src="/images/contact-visit/bern-map.svg" width="840" height="540" alt="" loading="lazy" />
          <svg viewBox="0 0 840 540" className="visit-map" focusable="false" aria-hidden="true">
            <path className="visit-route-underlay" d={visitRoute} />
            <path className="visit-route" pathLength="1" d={visitRoute} />
            <g className="visit-house-marker" transform={`translate(${contactVisitStart.join(' ')})`}>
              <path d="M 0 0 V -25" /><circle cy="-42" r="19" /><House x="-10" y="-52" width="20" height="20" />
              <text y="-70" textAnchor="middle">MAGIE</text>
            </g>
            <g className="visit-house-marker visit-house-marker--home" transform={`translate(${contactVisitEnd.join(' ')})`}>
              <circle className="visit-home-glow" cy="-42" r="32" />
              <path d="M 0 0 V -25" /><circle className="visit-home-face" cy="-42" r="19" /><House className="visit-home-icon" x="-10" y="-52" width="20" height="20" />
              <text y="-70" textAnchor="middle">{scene.home}</text>
            </g>
            <g className="visit-car" transform={`translate(${contactVisitEnd.join(' ')}) rotate(-99)`}>
              <image href="/images/contact-visit/car.webp" x="-32" y="-16" width="64" height="32" />
            </g>
            <g className="visit-destination" transform={`translate(${contactVisitEnd[0] + 20} ${contactVisitEnd[1] - 55})`}>
              <circle r="13" /><Check x="-8" y="-8" width="16" height="16" strokeWidth="3" />
            </g>
          </svg>
          {animate && <button
            type="button"
            className="visit-motion-toggle"
            onClick={() => setPaused(!paused)}
            disabled={completed}
            aria-label={paused ? scene.resume : scene.pause}
            title={paused ? scene.resume : scene.pause}
            aria-pressed={paused}
          ><span aria-hidden="true">{paused ? <Play size={17} /> : <Pause size={17} />}</span></button>}
          <a className="visit-map-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>
        </div>
      </div>

      <div className="contact-visit-copy">
        <ContactText field="visitTitle" value={copy.visitTitle} label="Título del bloque de visita" as="h3" id={titleID} controls={controls} />
        <ContactText field="visitDescription" value={copy.visitDescription} label="Explicación de la visita" as="p" className="contact-visit-description" controls={controls} />
      </div>
    </section>
  )
}
