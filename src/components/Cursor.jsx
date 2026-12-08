// Trailing ring. Add data-cursor="Label" to any element to turn the ring into a badge over it.
import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap.js'
import { finePointer } from '../lib/utils.js'

export default function Cursor() {
  const ring = useRef(null)
  const label = useRef(null)

  useGSAP(() => {
    if (!finePointer()) return
    const el = ring.current
    gsap.set(el, { xPercent: -50, yPercent: -50 })
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })

    const move = (event) => {
      x(event.clientX)
      y(event.clientY)
      el.style.opacity = 1
    }
    const over = (event) => {
      const target = event.target.closest?.('[data-cursor], a, button, input, select')
      const text = target?.dataset.cursor ?? ''
      const size = text ? 88 : target ? 56 : 28
      label.current.textContent = text
      gsap.to(el, {
        width: size,
        height: size,
        backgroundColor: text ? 'rgba(198,255,61,0.95)' : 'rgba(198,255,61,0)',
        duration: 0.3,
        overwrite: 'auto',
      })
    }
    const leave = () => (el.style.opacity = 0)

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  })

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[95] flex h-7 w-7 items-center justify-center rounded-full border border-acid opacity-0"
    >
      <span ref={label} className="eyebrow text-void" />
    </div>
  )
}
