import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap.js'
import MagneticButton from './MagneticButton.jsx'
import ProximityText from './ProximityText.jsx'

export default function CtaBanner({ title, text, to, action }) {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('[data-glyph]', {
        yPercent: 110,
        rotate: 20,
        autoAlpha: 0,
        duration: 1,
        ease: 'back.out(1.8)',
        stagger: { amount: 0.6, from: 'center' },
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
      gsap.fromTo(
        '[data-ring]',
        { scale: 0.4, rotate: 0 },
        {
          scale: 1.5,
          rotate: 120,
          ease: 'none',
          stagger: 0.05,
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1 },
        },
      )
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden px-6 py-32 text-center md:py-48">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            data-ring
            className="absolute aspect-square border border-acid/20"
            style={{ width: `${i * 18}vw`, minWidth: i * 110, borderRadius: '32%' }}
          />
        ))}
      </div>
      <div className="relative">
        <h2 className="text-[17vw] leading-[1.05] md:text-[12vw]">
          <ProximityText text={title} />
        </h2>
        <p data-fade className="mx-auto mt-6 max-w-md text-mute">
          {text}
        </p>
        <div data-fade className="mt-10">
          <MagneticButton to={to}>{action}</MagneticButton>
        </div>
      </div>
    </section>
  )
}
