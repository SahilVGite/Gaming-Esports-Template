// Pinned trophy: the giant type slides behind it while scrolling spins it round.
import { useRef } from 'react'
import { useIntro } from '../../hooks/useIntro.js'
import { gsap, useGSAP } from '../../lib/gsap.js'
import ThreeStage from '../../three/ThreeStage.jsx'

const loadScene = () => import('../../three/trophyScene.js')

export default function TrophyHero() {
  const root = useRef(null)
  const progress = useRef(0)
  const intro = useRef({ value: 0 })

  useIntro((timeline) => {
    const prize = { value: 0 }
    timeline
      .to(intro.current, { value: 1, duration: 2, ease: 'power3.out' }, 0)
      .from('[data-word]', { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.1)
      .from('[data-info]', { autoAlpha: 0, y: 30, stagger: 0.12 }, 0.6)
      .fromTo(
        prize,
        { value: 0 },
        {
          value: 2500000,
          duration: 2.2,
          onUpdate: () => {
            const target = root.current?.querySelector('[data-prize]')
            if (target) target.textContent = `$${Math.round(prize.value).toLocaleString('en-US')}`
          },
        },
        0.6,
      )
  }, root)

  useGSAP(
    () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: true,
          onUpdate: (self) => (progress.current = self.progress),
        },
      })
      timeline
        .to('[data-row="0"]', { xPercent: -38, ease: 'none' }, 0)
        .to('[data-row="1"]', { xPercent: 38, ease: 'none' }, 0)
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-svh overflow-hidden select-none" data-cursor="Drag">
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgb(122_92_255/0.3),transparent_70%)]" />
      <h1 className="absolute inset-0 flex flex-col items-center justify-center text-[27vw] leading-[1.02] md:text-[21vw]">
        {['Voidline', 'Open'].map((word, i) => (
          <span key={word} data-row={i} className="block overflow-hidden">
            <span data-word className={`block ${i ? 'text-transparent [-webkit-text-stroke:2px_rgb(198_255_61/0.55)]' : 'text-bone/90'}`}>
              {word}
            </span>
          </span>
        ))}
      </h1>

      <ThreeStage load={loadScene} options={{ progress, intro, events: root }} className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-x-6 bottom-8 flex flex-wrap items-end justify-between gap-4 md:inset-x-10">
        <div data-info>
          <p className="eyebrow text-mute">Prize pool</p>
          <p data-prize className="font-display text-5xl text-acid tabular-nums md:text-7xl">
            $0
          </p>
        </div>
        <p data-info className="eyebrow text-right leading-7">
          Season 08 finals
          <br />
          <span className="text-mute">Mumbai · 14 March 2027</span>
        </p>
      </div>
    </section>
  )
}
