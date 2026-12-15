'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useClassicEffects(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const progress = root.querySelector<HTMLElement>('#progress')
    const nav = root.querySelector<HTMLElement>('#nav')

    const onScroll = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      if (progress) {
        progress.style.width = `${max > 0 ? (doc.scrollTop / max) * 100 : 0}%`
      }
      nav?.classList.toggle('scrolled', window.scrollY > 12)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const anchorLinks = root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
    const onAnchorClick = (event: Event) => {
      const anchor = event.currentTarget as HTMLAnchorElement
      const href = anchor.getAttribute('href')
      if (!href || href === '#') {
        event.preventDefault()
        return
      }
      const target = root.querySelector(href)
      if (!target) return
      event.preventDefault()
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
      history.replaceState(null, '', href)
    }
    anchorLinks.forEach((link) => link.addEventListener('click', onAnchorClick))

    const ctx = gsap.context(() => {
      if (reduced) return

      const mm = gsap.matchMedia()

      // Hero entrance — same family as main site
      const heroWords = gsap.utils.toArray<HTMLElement>('[data-gsap-hero-word]')
      if (heroWords.length) {
        gsap.fromTo(
          heroWords,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.12,
            ease: 'power4.out',
            delay: 0.08,
          },
        )
      }

      gsap.fromTo(
        '[data-gsap="hero"]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          delay: 0.35,
        },
      )

      // Story: pin + word fan like "What I build" / main story
      mm.add('(min-width: 768px)', () => {
        const story = root.querySelector<HTMLElement>('[data-classic-story]')
        const storyWords = gsap.utils.toArray<HTMLElement>('[data-classic-story-word]')
        if (story && storyWords.length) {
          const mid = (storyWords.length - 1) / 2
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: story,
              pin: true,
              scrub: 0.85,
              start: 'top top',
              end: '+=110%',
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          })

          storyWords.forEach((word, i) => {
            tl.fromTo(
              word,
              { opacity: 0.35, y: 0 },
              { opacity: 1, y: (i - mid) * 28, ease: 'none', duration: 0.18 },
              0,
            )
          })

          tl.fromTo(
            '[data-classic-story-body]',
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.2, stagger: 0.06, ease: 'power2.out' },
            0.2,
          )
        }

        // Numbers: pin + horizontal scrub
        const numbers = root.querySelector<HTMLElement>('[data-classic-numbers]')
        const track = root.querySelector<HTMLElement>('[data-classic-numbers-track]')
        if (numbers && track) {
          const viewport = track.parentElement
          if (viewport) {
            const getScroll = () => Math.max(track.scrollWidth - viewport.clientWidth, 0)
            gsap.to(track, {
              x: () => -getScroll(),
              ease: 'none',
              scrollTrigger: {
                trigger: numbers,
                pin: true,
                scrub: 0.85,
                start: 'top top',
                end: () => `+=${getScroll() + window.innerHeight * 0.25}`,
                invalidateOnRefresh: true,
                anticipatePin: 1,
              },
            })
          }
        }

        // Process: pin + stagger phases
        const process = root.querySelector<HTMLElement>('[data-classic-process]')
        const phases = gsap.utils.toArray<HTMLElement>('[data-classic-phase]')
        if (process && phases.length) {
          gsap.set(phases, { opacity: 0.28, y: 40 })
          const ptl = gsap.timeline({
            scrollTrigger: {
              trigger: process,
              pin: true,
              scrub: 0.8,
              start: 'top top',
              end: `+=${phases.length * 45}%`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          })
          phases.forEach((phase, i) => {
            ptl.to(phase, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, i * 0.22)
            if (i > 0) {
              ptl.to(phases[i - 1], { opacity: 0.45, scale: 0.98, duration: 0.2 }, i * 0.22)
            }
          })
        }

        // Experience: pin + card stack scrub
        const exp = root.querySelector<HTMLElement>('[data-classic-exp]')
        const cards = gsap.utils.toArray<HTMLElement>('[data-classic-exp-card]')
        if (exp && cards.length) {
          gsap.set(cards, { autoAlpha: 0, y: 120 })
          const etl = gsap.timeline({
            scrollTrigger: {
              trigger: exp,
              pin: true,
              scrub: 0.75,
              start: 'top top',
              end: `+=${cards.length * 70}%`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          })
          cards.forEach((card, i) => {
            const t = i * 0.28
            if (i > 0) {
              etl.to(
                cards[i - 1],
                { scale: 0.96, y: -16, opacity: 0.78, duration: 0.22, ease: 'power2.inOut' },
                t,
              )
            }
            etl.to(
              card,
              { y: 0, autoAlpha: 1, scale: 1, duration: 0.28, ease: 'power2.out' },
              t,
            )
          })
        }
      })

      // Generic fade-ups for everything else
      gsap.utils
        .toArray<HTMLElement>('[data-gsap]:not([data-gsap="hero"])')
        .forEach((el) => {
          if (
            el.closest('[data-classic-story]') ||
            el.closest('[data-classic-numbers]') ||
            el.closest('[data-classic-process]') ||
            el.closest('[data-classic-exp]')
          ) {
            return
          }
          gsap.fromTo(
            el,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none none',
              },
            },
          )
        })

      // Mobile: simpler fades for pinned sections
      mm.add('(max-width: 767px)', () => {
        gsap.utils
          .toArray<HTMLElement>(
            '[data-classic-story] [data-gsap], [data-classic-numbers] [data-gsap], [data-classic-process] [data-gsap], [data-classic-exp] [data-gsap], [data-classic-story-word], [data-classic-story-body], [data-classic-phase], [data-classic-exp-card]',
          )
          .forEach((el) => {
            gsap.fromTo(
              el,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 90%' },
              },
            )
          })
      })
    }, root)

    return () => {
      ctx.revert()
      window.removeEventListener('scroll', onScroll)
      anchorLinks.forEach((link) => link.removeEventListener('click', onAnchorClick))
    }
  }, [rootRef])
}
