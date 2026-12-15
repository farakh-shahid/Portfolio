'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useQuietEffects(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const anchorLinks = root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
    const onAnchorClick = (event: Event) => {
      const anchor = event.currentTarget as HTMLAnchorElement
      const href = anchor.getAttribute('href')
      if (!href || href === '#') return
      const target = root.querySelector(href)
      if (!target) return
      event.preventDefault()
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
      history.replaceState(null, '', href)
    }
    anchorLinks.forEach((link) => link.addEventListener('click', onAnchorClick))

    const ctx = gsap.context(() => {
      if (reduced) return

      gsap.fromTo(
        '[data-quiet-reveal]',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: '[data-quiet-hero]',
            start: 'top 85%',
          },
        },
      )

      gsap.utils.toArray<HTMLElement>('[data-quiet-section]').forEach((section) => {
        gsap.fromTo(
          section,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          },
        )
      })
    }, root)

    return () => {
      ctx.revert()
      anchorLinks.forEach((link) => link.removeEventListener('click', onAnchorClick))
    }
  }, [rootRef])
}