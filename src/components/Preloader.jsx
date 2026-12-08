import { useRef } from 'react'
import { brand, games, players, stories } from '../data/content.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { reducedMotion } from '../lib/utils.js'
import { LogoMark } from './Logo.jsx'

const STATUS = ['Calibrating aim', 'Syncing the squad', 'Lighting the arena', 'Crossing the line']
const COLUMNS = 6

/** Waits for the heavy things (fonts, art, 3D code), but never longer than six seconds. */
function loadAssets() {
  const images = [...games, ...players, ...stories].map(({ image }) => {
    const img = new Image()
    img.src = image
    return img.decode().catch(() => {})
  })
  return Promise.race([
    Promise.allSettled([document.fonts.ready, import('../three/heroScene.js'), ...images]),
    new Promise((resolve) => setTimeout(resolve, 6000)),
  ])
}

export default function Preloader({ onDone }) {
  const root = useRef(null)

  useGSAP(
    (_, contextSafe) => {
      let cancelled = false
      const q = gsap.utils.selector(root)

      if (reducedMotion()) {
        loadAssets().then(() => !cancelled && onDone())
        return () => (cancelled = true)
      }

      const count = q('[data-count]')[0]
      const status = q('[data-status]')[0]
      const progress = { value: 0 }
      const render = () => {
        count.textContent = String(Math.round(progress.value)).padStart(3, '0')
        gsap.set(q('[data-bar]'), { scaleX: progress.value / 100 })
      }

      const intro = gsap
        .timeline()
        .from(q('[data-mark]'), { scale: 0, rotate: -180, duration: 0.8, ease: 'back.out(1.7)' })
        .from(q('[data-letter]'), { yPercent: 120, rotate: 14, stagger: 0.05, duration: 0.8, ease: 'power4.out' }, 0.15)
        .to(progress, { value: 86, duration: 1.35, ease: 'power2.inOut', onUpdate: render }, 0.1)
      STATUS.forEach((text, i) => {
        intro.to(status, { duration: 0.32, scrambleText: { text, chars: '01<>/#_', speed: 0.8 } }, i * 0.36)
      })

      const finish = contextSafe(() => {
        gsap
          .timeline({ onComplete: onDone })
          .to(progress, { value: 100, duration: 0.3, ease: 'power2.out', onUpdate: render })
          .to(q('[data-letter]'), { yPercent: -120, stagger: 0.03, duration: 0.4, ease: 'power3.in' }, '+=0.05')
          .to(q('[data-fadeout]'), { autoAlpha: 0, y: -30, duration: 0.4 }, '<')
          .to(q('[data-col]'), { yPercent: -101, duration: 0.75, ease: 'hop', stagger: 0.05 }, '-=0.15')
      })

      Promise.all([loadAssets(), intro.then()]).then(() => !cancelled && finish())
      return () => (cancelled = true)
    },
    { scope: root },
  )

  return (
    <div ref={root} className="fixed inset-0 z-[85]" role="status" aria-label="Loading">
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div key={i} data-col className="h-full flex-1 bg-panel" style={{ marginRight: -1 }} />
        ))}
      </div>

      <div className="relative flex h-full flex-col justify-between p-6 md:p-10">
        <div data-fadeout className="eyebrow flex justify-between text-mute">
          <span>{brand.name} Esports</span>
          <span data-status>Booting</span>
        </div>

        <div className="flex flex-col items-center gap-5">
          <div data-fadeout>
            <LogoMark data-mark className="h-14 w-14 text-acid md:h-20 md:w-20" />
          </div>
          <p className="flex overflow-hidden font-display text-[17vw] leading-[1.15] md:text-[12vw]">
            {brand.name.split('').map((letter, i) => (
              <span key={i} data-letter className="inline-block">
                {letter}
              </span>
            ))}
          </p>
        </div>

        <div data-fadeout>
          <div className="flex items-end justify-between">
            <span className="eyebrow text-mute">{brand.tagline}</span>
            <span data-count className="font-display text-6xl leading-none text-acid tabular-nums md:text-8xl">
              000
            </span>
          </div>
          <div className="mt-4 h-[3px] w-full bg-bone/10">
            <div data-bar className="h-full origin-left scale-x-0 bg-acid" />
          </div>
        </div>
      </div>
    </div>
  )
}
