// Pinned "player select" screen: each star wipes diagonally over the previous one.
import { useRef } from 'react'
import { games, players } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'

const STARS = players.slice(0, 4)
const HIDDEN = 'polygon(135% 0%, 135% 0%, 100% 100%, 100% 100%)'
const SHOWN = 'polygon(0% 0%, 135% 0%, 100% 100%, -35% 100%)'

export default function Spotlight() {
  const root = useRef(null)

  useGSAP(
    () => {
      const panels = gsap.utils.toArray('[data-panel]')
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: `+=${panels.length * 80}%`, pin: true, scrub: 0.6 },
      })

      panels.forEach((panel, i) => {
        if (!i) return
        const q = gsap.utils.selector(panel)
        const at = (i - 1) * 1.5 + 0.4
        timeline
          .fromTo(panel, { clipPath: HIDDEN }, { clipPath: SHOWN, duration: 1, ease: 'power2.inOut' }, at)
          .from(q('[data-portrait]'), { scale: 1.35, xPercent: 14, duration: 1.1, ease: 'power2.out' }, at)
          .from(q('[data-number]'), { yPercent: 45, duration: 1.1, ease: 'power2.out' }, at)
          .from(q('[data-name]'), { xPercent: -40, autoAlpha: 0, duration: 0.6 }, at + 0.5)
          .from(q('[data-bar]'), { scaleX: 0, stagger: 0.08, duration: 0.5 }, at + 0.65)
          .to('[data-index]', { yPercent: -(i * 100) / panels.length, duration: 0.5 }, at + 0.3)
      })
      timeline.to({}, { duration: 0.4 })

      gsap.from(panels[0].querySelectorAll('[data-bar]'), {
        scaleX: 0,
        stagger: 0.1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 40%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-svh overflow-hidden bg-void" aria-label="Star players">
      {STARS.map((player) => (
        <article
          key={player.id}
          data-panel
          className="absolute inset-0 grid grid-rows-[1fr_auto] bg-void md:grid-cols-2 md:grid-rows-1"
          style={{ backgroundImage: `radial-gradient(90% 90% at 70% 40%, ${player.color}38, transparent 70%)` }}
        >
          <span
            data-number
            aria-hidden="true"
            className="pointer-events-none absolute top-[8%] left-1/2 -translate-x-1/2 font-display text-[60vw] leading-none md:text-[36vw]"
            style={{ color: 'transparent', WebkitTextStroke: `1px ${player.color}55` }}
          >
            {player.number}
          </span>

          <div className="relative min-h-0 overflow-hidden md:order-2">
            <img
              data-portrait
              src={player.image}
              alt={player.name}
              className="absolute inset-0 h-full w-full object-cover [mask-image:linear-gradient(to_right,transparent,black_25%)]"
            />
          </div>

          <div className="relative flex flex-col justify-center p-6 pb-14 md:p-14">
            <div data-name>
              <p className="eyebrow" style={{ color: player.color }}>
                {games.find((game) => game.id === player.game).title} · {player.role}
              </p>
              <h2 className="mt-2 text-[22vw] leading-[1.02] md:text-[11vw]">{player.tag}</h2>
              <p className="text-lg text-mute">{player.name}</p>
            </div>

            <dl className="mt-6 max-w-md space-y-4 md:mt-10">
              {Object.entries(player.stats).map(([label, value]) => (
                <div key={label}>
                  <div className="eyebrow flex justify-between">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                  <div className="mt-2 h-2 bg-bone/10">
                    <div data-bar className="h-full origin-left" style={{ width: `${value}%`, background: player.color }} />
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </article>
      ))}

      <div className="eyebrow absolute bottom-5 left-6 flex gap-3 md:left-14">
        <span className="h-4 overflow-hidden leading-4 text-acid">
          <span data-index className="block">
            {STARS.map((player, i) => (
              <span key={player.id} className="block h-4">
                0{i + 1}
              </span>
            ))}
          </span>
        </span>
        <span className="leading-4 text-mute">/ 0{STARS.length} headliners</span>
      </div>
    </section>
  )
}
