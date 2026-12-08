// Editorial list with a preview image that chases the cursor and tilts with its speed.
import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap.js'
import { finePointer } from '../lib/utils.js'

export default function HoverList({ items }) {
  const root = useRef(null)
  const preview = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      if (!finePointer()) return
      const el = preview.current
      const list = root.current
      gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0 })
      const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' })
      const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })
      const tilt = gsap.quickTo(el, 'rotation', { duration: 0.5, ease: 'power3' })
      const settle = gsap.delayedCall(0.12, () => tilt(0)).pause()
      let lastX = 0

      const move = (event) => {
        const rect = list.getBoundingClientRect()
        x(event.clientX - rect.left)
        y(event.clientY - rect.top)
        tilt(gsap.utils.clamp(-16, 16, (event.clientX - lastX) * 0.7))
        lastX = event.clientX
        settle.restart(true)
      }
      const show = () => gsap.to(el, { scale: 1, duration: 0.5, ease: 'back.out(1.6)', overwrite: 'auto' })
      const hide = () => gsap.to(el, { scale: 0, duration: 0.35, ease: 'power3.in', overwrite: 'auto' })

      list.addEventListener('pointermove', move)
      list.addEventListener('pointerenter', show)
      list.addEventListener('pointerleave', hide)
      return () => {
        list.removeEventListener('pointermove', move)
        list.removeEventListener('pointerenter', show)
        list.removeEventListener('pointerleave', hide)
      }
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative">
      <ul className="border-t border-bone/15">
        {items.map((item, i) => (
          <li
            key={item.title}
            data-fade
            onPointerEnter={() => setActive(i)}
            className="group relative overflow-hidden border-b border-bone/15"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-acid transition-transform duration-500 ease-[cubic-bezier(.8,0,.1,1)] group-hover:origin-top group-hover:scale-y-100" />
            <div className="relative flex flex-col gap-3 py-6 transition-all duration-500 group-hover:px-6 group-hover:text-void md:flex-row md:items-center md:justify-between md:py-9">
              <h3 className="text-3xl leading-[1.05] md:text-6xl">{item.title}</h3>
              <img src={item.image} alt="" className="aspect-[3/1] w-full object-cover pointer-fine:hidden" />
              <p className="eyebrow flex shrink-0 gap-6 opacity-70">
                <span>{item.tag}</span>
                <span>{item.date}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div
        ref={preview}
        aria-hidden="true"
        className="clip-notch pointer-events-none absolute top-0 left-0 z-10 hidden aspect-[3/2] w-[22rem] scale-0 overflow-hidden pointer-fine:block"
      >
        <div
          className="h-full transition-transform duration-500 ease-[cubic-bezier(.8,0,.1,1)]"
          style={{ transform: `translateY(${-active * 100}%)` }}
        >
          {items.map((item) => (
            <img key={item.title} src={item.image} alt="" className="h-full w-full object-cover" />
          ))}
        </div>
      </div>
    </div>
  )
}
