// Button that is pulled toward the cursor and floods with colour from where the pointer enters.
import { useRef } from 'react'
import { gsap } from '../lib/gsap.js'
import { finePointer } from '../lib/utils.js'
import TransitionLink from './TransitionLink.jsx'

const VARIANTS = {
  solid: { base: 'bg-acid text-void', fill: 'bg-bone' },
  ghost: { base: 'border border-bone/30 text-bone hover:text-void', fill: 'bg-acid' },
}

export default function MagneticButton({ to, children, variant = 'solid', className = '', ...props }) {
  const wrap = useRef(null)
  const style = VARIANTS[variant]
  const Tag = to ? TransitionLink : 'button'

  const fillAt = (event, scale) => {
    const rect = wrap.current.getBoundingClientRect()
    const fill = wrap.current.querySelector('[data-fill]')
    gsap.set(fill, { x: event.clientX - rect.left, y: event.clientY - rect.top })
    gsap.to(fill, { scale, duration: 0.55, ease: 'power3.out', overwrite: 'auto' })
  }

  const move = (event) => {
    if (!finePointer()) return
    const rect = wrap.current.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    gsap.to(wrap.current.firstElementChild, { x: x * 0.3, y: y * 0.45, duration: 0.5, ease: 'power3.out' })
    gsap.to(wrap.current.querySelector('[data-label]'), { x: x * 0.12, y: y * 0.2, duration: 0.5, ease: 'power3.out' })
  }

  const enter = (event) => fillAt(event, 1)

  const leave = (event) => {
    fillAt(event, 0)
    gsap.to([wrap.current.firstElementChild, wrap.current.querySelector('[data-label]')], {
      x: 0,
      y: 0,
      duration: 0.9,
      ease: 'elastic.out(1, 0.35)',
    })
  }

  return (
    <span
      ref={wrap}
      className={`inline-block ${className}`}
      onPointerMove={move}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      <Tag
        {...(to ? { to } : { type: 'button' })}
        {...props}
        className={`clip-notch relative flex w-full items-center justify-center overflow-hidden px-8 py-4 transition-colors duration-300 ${style.base}`}
      >
        <span
          data-fill
          className={`pointer-events-none absolute top-0 left-0 -mt-[200px] -ml-[200px] h-[400px] w-[400px] scale-0 rounded-full ${style.fill}`}
        />
        <span data-label className="eyebrow relative">
          {children}
        </span>
      </Tag>
    </span>
  )
}
