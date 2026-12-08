import { useRef } from 'react'
import SectionHeading from '../../components/SectionHeading.jsx'
import { stats } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'

const DIALS = ['82%', '68%', '91%', '76%']

/** Moves a soft spotlight to wherever the pointer is inside a card. */
const spotlight = (event) => {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--x', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--y', `${event.clientY - rect.top}px`)
}

export default function Stats() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.utils.toArray('[data-stat]').forEach((card, i) => {
        const number = card.querySelector('[data-number]')
        const { value, decimals } = stats[i]
        const counter = { value: 0 }
        const timeline = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%' }, delay: (i % 2) * 0.12 })
        timeline
          .from(card, { rotateX: -55, y: 80, autoAlpha: 0, duration: 1, ease: 'power3.out' })
          .fromTo(
            counter,
            { value: 0 },
            {
              value,
              duration: 1.8,
              ease: 'power3.out',
              onUpdate: () => (number.textContent = counter.value.toFixed(decimals ?? 0)),
            },
            0.15,
          )
          .fromTo(
            card.querySelector('[data-arc]'),
            { drawSVG: '0%' },
            { drawSVG: DIALS[i], duration: 1.8, ease: 'power3.inOut' },
            0.15,
          )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="px-6 py-28 md:px-10">
      <SectionHeading kicker="The record" title="Numbers don't tilt" />
      <div className="mt-14 grid gap-4 [perspective:1400px] md:grid-cols-2">
        {stats.map((stat) => (
          <div
            key={stat.label}
            data-stat
            onPointerMove={spotlight}
            className="clip-notch group relative origin-bottom overflow-hidden border border-bone/10 bg-panel p-8 md:p-10"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(420px_circle_at_var(--x,50%)_var(--y,50%),rgb(122_92_255/0.35),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="relative flex items-start justify-between gap-4">
              <p className="eyebrow">{stat.label}</p>
              <svg viewBox="0 0 80 80" className="h-16 w-16 -rotate-90 transition-transform duration-700 group-hover:rotate-90" aria-hidden="true">
                <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="6" />
                <circle data-arc cx="40" cy="40" r="34" fill="none" stroke="var(--color-acid)" strokeWidth="6" />
              </svg>
            </div>
            <p className="relative mt-6 font-display text-[22vw] leading-none transition-colors duration-500 group-hover:text-acid md:text-[10vw]">
              {stat.prefix}
              <span data-number className="tabular-nums">
                0
              </span>
              {stat.suffix}
            </p>
            <p className="relative mt-4 text-mute">{stat.note}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
