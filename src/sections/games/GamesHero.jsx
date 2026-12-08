// Headline letters are windows onto artwork; the art pans and the lines slide apart on scroll.
import { useRef } from 'react'
import { games } from '../../data/content.js'
import { useIntro } from '../../hooks/useIntro.js'
import { gsap, useGSAP } from '../../lib/gsap.js'
import { asset, finePointer } from '../../lib/utils.js'

const LINES = [
  { text: 'Pick', image: asset('media/reel-poster.webp') },
  { text: 'your', image: games[1].image },
  { text: 'arena', image: games[3].image },
]

const FLOATERS = [
  { game: games[0], className: 'top-[14%] left-[6%] w-[22vw] md:w-[12vw] -rotate-6', depth: 38 },
  { game: games[1], className: 'top-[18%] right-[8%] w-[26vw] md:w-[14vw] rotate-6', depth: 70 },
  { game: games[2], className: 'bottom-[10%] left-[14%] w-[24vw] md:w-[11vw] rotate-3', depth: 55 },
  { game: games[3], className: 'bottom-[14%] right-[5%] w-[20vw] md:w-[10vw] -rotate-3', depth: 28 },
]

export default function GamesHero() {
  const root = useRef(null)

  useIntro((timeline) => {
    timeline
      .from('[data-slide]', { xPercent: (i) => (i % 2 ? 60 : -60), autoAlpha: 0, duration: 1.3, stagger: 0.12 })
      .from('[data-floater] img', { scale: 0, rotate: 40, duration: 1.2, stagger: 0.1, ease: 'back.out(1.5)' }, 0.3)
      .from('[data-note]', { autoAlpha: 0, y: 20 }, 0.8)
  }, root)

  useGSAP(
    () => {
      const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.utils.toArray('[data-row]').forEach((row, i) => {
        gsap.to(row, { xPercent: i % 2 ? 18 : -18, ease: 'none', scrollTrigger: { ...scrub } })
        gsap.fromTo(
          row.querySelector('[data-fill]'),
          { backgroundPosition: '50% 20%' },
          { backgroundPosition: '50% 75%', ease: 'none', scrollTrigger: { ...scrub } },
        )
      })
      const floaters = gsap.utils.toArray('[data-floater]')
      floaters.forEach((floater, i) => {
        gsap.to(floater, { yPercent: -FLOATERS[i].depth * 2, ease: 'none', scrollTrigger: { ...scrub } })
      })

      if (!finePointer()) return
      const setters = floaters.map((floater) => ({
        x: gsap.quickTo(floater, 'x', { duration: 1, ease: 'power3' }),
        y: gsap.quickTo(floater, 'y', { duration: 1, ease: 'power3' }),
      }))
      const move = (event) => {
        const x = event.clientX / window.innerWidth - 0.5
        const y = event.clientY / window.innerHeight - 0.5
        setters.forEach((setter, i) => {
          setter.x(x * FLOATERS[i].depth * -1.4)
          setter.y(y * FLOATERS[i].depth * -1.4)
        })
      }
      window.addEventListener('pointermove', move)
      return () => window.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  return (
    <section ref={root} className="bg-grid relative flex h-svh flex-col items-center justify-center overflow-hidden">
      {FLOATERS.map(({ game, className }) => (
        <div key={game.id} data-floater className={`absolute ${className}`}>
          <img src={game.image} alt="" className="clip-notch w-full opacity-50" />
        </div>
      ))}

      <h1 className="relative mt-10 text-center text-[min(31vw,25svh)] leading-[0.98] md:text-[min(17vw,25svh)]">
        {LINES.map((line) => (
          <span key={line.text} data-row className="block">
            <span data-slide className="block">
              <span
                data-fill
                className="block bg-cover bg-clip-text px-[0.05em] pt-[0.04em] text-transparent saturate-150"
                style={{
                  backgroundImage: `linear-gradient(rgb(255 255 255 / 0.22), rgb(255 255 255 / 0.22)), url("${line.image}")`,
                }}
              >
                {line.text}
              </span>
            </span>
          </span>
        ))}
      </h1>

      <p data-note className="eyebrow absolute bottom-6 text-mute">
        Four titles · one standard · scroll ↓
      </p>
    </section>
  )
}
