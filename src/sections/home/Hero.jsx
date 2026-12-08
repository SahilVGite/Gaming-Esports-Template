import { useRef } from 'react'
import MagneticButton from '../../components/MagneticButton.jsx'
import { useIntro } from '../../hooks/useIntro.js'
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../../lib/gsap.js'
import ThreeStage from '../../three/ThreeStage.jsx'

const loadScene = () => import('../../three/heroScene.js')

const CHAPTERS = [
  {
    kicker: 'Esports organisation · Est. 2019',
    lines: ['Play beyond', 'the line'],
    text: 'Four titles. Thirty-eight athletes. One signal that refuses to drop.',
  },
  {
    kicker: 'Chapter 02 · The crest',
    lines: ['Many minds', 'one signal'],
    text: 'Every player wears the same mark and answers to the same standard.',
  },
  {
    kicker: 'Chapter 03 · The arena',
    lines: ['Built for', 'the big stage'],
    text: 'Eighteen thousand seats, one trophy and nowhere to hide. Good.',
  },
]

export default function Hero() {
  const root = useRef(null)
  const progress = useRef(0)
  const intro = useRef({ value: 0 })

  useGSAP(
    (_, contextSafe) => {
      const parts = gsap.utils.toArray('[data-chapter]').map((chapter, i) => {
        if (i) gsap.set(chapter, { autoAlpha: 0 })
        return {
          chapter,
          chars: SplitText.create(chapter.querySelectorAll('[data-line]'), { type: 'words,chars' }).chars,
          subs: chapter.querySelectorAll('[data-sub]'),
        }
      })
      let active = 0

      const show = contextSafe((next) => {
        const direction = next > active ? 1 : -1
        active = next
        parts.forEach(({ chapter, chars, subs }, i) => {
          gsap.to(chapter, { autoAlpha: i === next ? 1 : 0, duration: i === next ? 0.05 : 0.25, overwrite: true })
          if (i !== next) return
          gsap.fromTo(
            chars,
            { yPercent: 115 * direction },
            { yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: 0.018, overwrite: true },
          )
          gsap.fromTo(subs, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, delay: 0.25, duration: 0.6, overwrite: true })
        })
        gsap.to('[data-counter]', { yPercent: -next * 100, duration: 0.6, ease: 'hop' })
      })

      const meter = root.current.querySelector('[data-meter]')
      const hint = root.current.querySelector('[data-hint]')

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: '+=260%',
        pin: true,
        onUpdate: (self) => {
          progress.current = self.progress
          const next = self.progress < 0.27 ? 0 : self.progress < 0.71 ? 1 : 2
          if (next !== active) show(next)
          gsap.set(meter, { scaleX: self.progress })
          gsap.set(hint, { autoAlpha: self.progress < 0.03 ? 1 : 0 })
        },
      })
    },
    { scope: root },
  )

  useIntro((timeline) => {
    timeline
      .to(intro.current, { value: 1, duration: 2.4, ease: 'power2.out' }, 0)
      .from('[data-chapter="0"] [data-line]', { yPercent: 115, duration: 1.1, stagger: 0.12 }, 0.3)
      .from('[data-chapter="0"] [data-sub]', { autoAlpha: 0, y: 30, duration: 0.8, stagger: 0.1 }, 0.7)
      .from('[data-hud]', { autoAlpha: 0, duration: 0.8 }, 1)
  }, root)

  return (
    <section ref={root} className="relative h-svh overflow-hidden select-none">
      <ThreeStage load={loadScene} options={{ progress, intro, events: root }} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent" />

      {CHAPTERS.map((chapter, i) => {
        const Title = i === 0 ? 'h1' : 'h2'
        return (
          <div
            key={chapter.kicker}
            data-chapter={i}
            className="pointer-events-none absolute inset-x-6 bottom-28 md:inset-x-10 md:bottom-24"
          >
            <p data-sub className="eyebrow mb-4 text-acid">
              {chapter.kicker}
            </p>
            <Title className="text-[14vw] leading-[1.04] md:text-[8.4vw]">
              {chapter.lines.map((line) => (
                <span key={line} className="block overflow-hidden">
                  <span data-line className="block">
                    {line}
                  </span>
                </span>
              ))}
            </Title>
            <p data-sub className="mt-5 max-w-md text-bone/75">
              {chapter.text}
            </p>
            {i === 0 && (
              <div data-sub className="pointer-events-auto mt-7 flex flex-wrap gap-4">
                <MagneticButton to="/games">Explore the games</MagneticButton>
                <MagneticButton to="/roster" variant="ghost">
                  Meet the squad
                </MagneticButton>
              </div>
            )}
          </div>
        )
      })}

      <div data-hud className="eyebrow pointer-events-none absolute inset-x-6 bottom-6 flex items-center gap-6 text-mute md:inset-x-10">
        <span className="flex h-4 overflow-hidden text-bone">
          <span data-counter className="block h-full">
            {CHAPTERS.map((_, i) => (
              <span key={i} className="block h-full leading-4">
                0{i + 1}
              </span>
            ))}
          </span>
        </span>
        <span className="h-px flex-1 bg-bone/15">
          <span data-meter className="block h-full origin-left scale-x-0 bg-acid" />
        </span>
        <span className="hidden md:inline">Move · Click · Drag</span>
        <span data-hint className="animate-bounce text-acid">
          Scroll ↓
        </span>
      </div>
    </section>
  )
}
