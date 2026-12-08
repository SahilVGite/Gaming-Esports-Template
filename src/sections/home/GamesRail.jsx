// Pinned horizontal gallery: vertical scrolling drives it sideways.
import { useRef } from 'react'
import GlitchImage from '../../components/GlitchImage.jsx'
import MagneticButton from '../../components/MagneticButton.jsx'
import { games } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'

export default function GamesRail() {
  const root = useRef(null)

  useGSAP(
    () => {
      const track = root.current.querySelector('[data-track]')
      const meter = root.current.querySelector('[data-meter]')
      const distance = () => track.scrollWidth - track.parentElement.clientWidth
      const skew = gsap.quickTo('[data-skew]', 'skewX', { duration: 0.4, ease: 'power3' })
      const settle = gsap.delayedCall(0.15, () => skew(0)).pause()

      const rail = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -450))
            settle.restart(true)
            gsap.set(meter, { scaleX: self.progress })
          },
        },
      })

      gsap.utils.toArray('[data-panel]').forEach((panel) => {
        const q = gsap.utils.selector(panel)
        gsap.from(q('[data-rise]'), {
          y: 70,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: 'power4.out',
          scrollTrigger: { trigger: panel, containerAnimation: rail, start: 'left 65%', toggleActions: 'play none none reverse' },
        })
        if (!q('[data-art]').length) return // the closing panel has text only

        const across = { trigger: panel, containerAnimation: rail, start: 'left right', end: 'right left', scrub: true }

        gsap.fromTo(q('[data-art]'), { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: across })
        gsap.fromTo(q('[data-number]'), { x: 220 }, { x: -220, ease: 'none', scrollTrigger: { ...across } })
        gsap.fromTo(
          q('[data-frame]'),
          { rotateY: 32, scale: 0.82 },
          {
            rotateY: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: panel, containerAnimation: rail, start: 'left right', end: 'center center', scrub: true },
          },
        )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-svh overflow-hidden bg-void">
      <div data-track className="flex h-full w-max items-center will-change-transform">
        <div className="w-[85vw] shrink-0 px-6 md:w-[42vw] md:px-10">
          <p data-fade className="eyebrow text-acid">
            Our divisions
          </p>
          <h2 data-split className="mt-3 text-7xl leading-[1.08] md:text-[8.5vw]">
            Four arenas
          </h2>
          <p data-fade className="mt-6 max-w-sm text-mute">
            Different games, same obsession. Keep scrolling to walk through each one.
          </p>
          <p data-fade className="eyebrow mt-10 text-mute">
            Scroll →
          </p>
        </div>

        {games.map((game, i) => (
          <article
            key={game.id}
            data-panel
            className="relative flex h-full w-[88vw] shrink-0 flex-col justify-center gap-6 px-4 md:w-[74vw] md:flex-row md:items-center md:justify-start md:gap-14 md:px-12"
          >
            <span
              data-number
              aria-hidden="true"
              className="text-outline pointer-events-none absolute top-[6%] right-0 font-display text-[34vw] leading-none md:text-[24vw]"
            >
              0{i + 1}
            </span>

            <div data-skew className="relative shrink-0 self-center [perspective:1200px]">
              <div data-frame data-cursor="View" className="clip-notch group relative h-[46svh] aspect-[3/4] md:h-[72svh]">
                <div className="absolute inset-0 overflow-hidden">
                  <div data-art className="h-full w-full scale-[1.22]">
                    <GlitchImage
                      src={game.image}
                      alt={`${game.title} key art`}
                      className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
                <span className="eyebrow absolute bottom-5 left-6 translate-y-3 bg-void/80 px-3 py-2 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  {game.squad} · {game.rank}
                </span>
              </div>
            </div>

            <div className="relative max-w-md">
              <p data-rise className="eyebrow" style={{ color: game.color }}>
                {game.genre}
              </p>
              <h3 data-rise className="mt-2 text-5xl leading-[1.05] md:text-[5.4vw]">
                {game.title}
              </h3>
              <p data-rise className="mt-4 text-mute">
                {game.blurb}
              </p>
              <div data-rise className="mt-6 flex items-center gap-4">
                <span className="h-px w-16" style={{ background: game.color }} />
                <span className="eyebrow">{game.rank}</span>
              </div>
            </div>
          </article>
        ))}

        <div data-panel className="flex w-[80vw] shrink-0 flex-col items-center justify-center gap-8 text-center md:w-[44vw]">
          <h3 data-rise className="text-6xl leading-[1.05] md:text-8xl">
            Pick your
            <br />
            arena
          </h3>
          <div data-rise>
            <MagneticButton to="/games">All games</MagneticButton>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-6 bottom-6 h-px bg-bone/15 md:inset-x-10">
        <div data-meter className="h-full origin-left scale-x-0 bg-acid" />
      </div>
    </section>
  )
}
