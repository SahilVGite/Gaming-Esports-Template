// Endless ticker that speeds up, skews and reverses with the scroll.
import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js'
import { reducedMotion } from '../lib/utils.js'

export default function Marquee({ items, direction = 1, duration = 28, className = '', itemClassName = '' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const track = root.current.firstElementChild
      const tween = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration, ease: 'none', repeat: -1 })
      // start deep into the repeats so it can also run backwards
      tween.totalTime(duration * 200).timeScale(direction)

      const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' })
      const settle = gsap.delayedCall(0.15, () => skew(0)).pause()

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const velocity = gsap.utils.clamp(-3000, 3000, self.getVelocity())
          const base = direction * self.direction
          gsap.fromTo(
            tween,
            { timeScale: base * (1 + Math.abs(velocity) / 400) },
            { timeScale: base, duration: 1, overwrite: true },
          )
          skew(velocity / -260)
          settle.restart(true)
        },
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      <div className="flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {[...items, ...items].map((item, i) => (
              <li key={i} className={`flex items-center whitespace-nowrap ${itemClassName}`}>
                <span className="px-[0.35em]">{item}</span>
                <span className="px-[0.2em] text-[0.5em]">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
