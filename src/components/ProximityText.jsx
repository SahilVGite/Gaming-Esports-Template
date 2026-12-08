// Letters stretch and light up as the cursor gets close. Each letter has an inner
// [data-glyph] span so entrance animations don't fight the hover transform.
import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap.js'
import { finePointer } from '../lib/utils.js'

export default function ProximityText({ text, className = '', radius = 280 }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!finePointer()) return
      const chars = gsap.utils.toArray('[data-char]', root.current)
      const stretch = chars.map((c) => gsap.quickTo(c, 'scaleY', { duration: 0.45, ease: 'power3' }))
      const lift = chars.map((c) => gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3' }))

      const move = (event) => {
        const bounds = root.current.getBoundingClientRect()
        if (bounds.bottom < 0 || bounds.top > window.innerHeight) return
        chars.forEach((char, i) => {
          const rect = char.getBoundingClientRect()
          const distance = Math.hypot(
            event.clientX - (rect.left + rect.width / 2),
            event.clientY - (rect.top + rect.height / 2),
          )
          const force = Math.max(0, 1 - distance / radius)
          stretch[i](1 + force * 0.28)
          lift[i](force * -14)
          char.style.color = force > 0.45 ? 'var(--color-acid)' : ''
        })
      }
      window.addEventListener('pointermove', move)
      return () => window.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  return (
    <span ref={root} className={`block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, w) => (
          <span key={w} className="mx-[0.12em] inline-block whitespace-nowrap">
            {word.split('').map((letter, i) => (
              <span key={i} data-char className="inline-block origin-bottom transition-colors">
                <span data-glyph className="inline-block">
                  {letter}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  )
}
