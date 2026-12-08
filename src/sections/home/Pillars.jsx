// Pinned deck: each card slides in over the last one, which sinks back into the stack.
import { useRef } from 'react'
import { pillars } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'

// one line-art diagram per card, drawn in as the card arrives
const DIAGRAMS = [
  ['M100 20a80 80 0 1 1-.1 0', 'M100 50a50 50 0 1 1-.1 0', 'M100 80a20 20 0 1 1-.1 0', 'M100 0V60M100 140V200M0 100H60M140 100H200'],
  ['M10 190V10M10 190H190', 'M20 160L55 120L85 140L120 70L150 95L185 25', 'M40 190V150M75 190V135M110 190V105M145 190V120M180 190V70'],
  ['M10 100C40 20 70 20 100 100S160 180 190 100', 'M10 100C40 60 70 60 100 100S160 140 190 100', 'M10 100H190', 'M100 15a85 85 0 1 1-.1 0'],
  ['M50 50H150V150H50Z', 'M75 75H125V125H75Z', 'M70 50V10M100 50V10M130 50V10M70 190V150M100 190V150M130 190V150', 'M50 70H10M50 100H10M50 130H10M190 70H150M190 100H150M190 130H150'],
]

export default function Pillars() {
  const root = useRef(null)

  useGSAP(
    () => {
      const cards = gsap.utils.toArray('[data-card]')
      gsap.set(cards.slice(1), { y: () => window.innerHeight, rotate: 7 })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=280%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      cards.slice(1).forEach((card, i) => {
        timeline.to(card, { y: 0, rotate: 0, duration: 1, ease: 'power2.out' }, i)
        cards.slice(0, i + 1).forEach((below, j) => {
          const depth = i + 1 - j
          timeline.to(below, { scale: 1 - depth * 0.055, y: depth * -34, rotate: (j % 2 ? 1 : -1) * depth * 0.8, duration: 1 }, i)
          timeline.to(below.querySelector('[data-dim]'), { opacity: depth * 0.28, duration: 1 }, i)
        })
        timeline.from(card.querySelectorAll('path'), { drawSVG: '0%', stagger: 0.08, duration: 0.7 }, i + 0.25)
      })

      gsap.from(cards[0].querySelectorAll('path'), {
        drawSVG: '0%',
        stagger: 0.15,
        duration: 1.4,
        scrollTrigger: { trigger: root.current, start: 'top 55%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative flex h-svh flex-col overflow-hidden px-4 pt-24 pb-8 md:px-10">
      <div className="flex items-end justify-between">
        <h2 data-split className="text-5xl leading-[1.08] md:text-7xl">
          How we win
        </h2>
        <p className="eyebrow hidden text-mute md:block">Four pillars · no shortcuts</p>
      </div>

      <div className="relative mt-16 flex-1">
        {pillars.map((pillar, i) => (
          <article
            key={pillar.title}
            data-card
            className="clip-notch absolute inset-0 mx-auto grid max-w-6xl content-center gap-8 overflow-hidden border border-bone/10 bg-panel p-7 md:grid-cols-[1.2fr_1fr] md:items-center md:p-16"
          >
            <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: pillar.color }} />
            <div>
              <p className="eyebrow" style={{ color: pillar.color }}>
                Pillar 0{i + 1}
              </p>
              <h3 className="mt-3 text-6xl leading-[1.05] md:text-8xl">{pillar.title}</h3>
              <p className="mt-5 max-w-md text-mute">{pillar.text}</p>
              <ul className="mt-7 space-y-3">
                {pillar.points.map((point) => (
                  <li key={point} className="group flex items-center gap-4 border-b border-bone/10 pb-3">
                    <span className="h-2 w-2 rotate-45 transition-transform duration-500 group-hover:rotate-[225deg] group-hover:scale-150" style={{ background: pillar.color }} />
                    <span className="transition-transform duration-300 group-hover:translate-x-2">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <svg viewBox="-4 -4 208 208" className="mx-auto hidden w-full max-w-sm md:block" fill="none" stroke={pillar.color} strokeWidth="1.5" aria-hidden="true">
              {DIAGRAMS[i].map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
            <span data-dim className="pointer-events-none absolute inset-0 bg-void opacity-0" />
          </article>
        ))}
      </div>
    </section>
  )
}
