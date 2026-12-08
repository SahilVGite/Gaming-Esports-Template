// Pinned playoff bracket: connectors draw themselves and winners light up round by round.
// It is laid out on a 1200 x 620 board that scales to the screen (and pans on phones).
import { useRef } from 'react'
import { bracket } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'
import { LogoMark } from '../../components/Logo.jsx'

const BOARD = { width: 1200, height: 620 }
const ROUNDS = [
  { name: 'Quarter-finals', x: 0, ys: [80, 233, 387, 540], matches: bracket.quarter },
  { name: 'Semi-finals', x: 330, ys: [156, 464], matches: bracket.semi },
  { name: 'Final', x: 660, ys: [310], matches: bracket.final },
]
const CARD = 250

// connector from the right edge of a match to the left edge of the next one
const link = (x, fromY, toY) => `M${x + CARD} ${fromY}H${x + CARD + 40}V${toY}H${x + CARD + 80}`
const LINKS = [
  ROUNDS[0].ys.map((y, i) => link(ROUNDS[0].x, y, ROUNDS[1].ys[Math.floor(i / 2)])),
  ROUNDS[1].ys.map((y) => link(ROUNDS[1].x, y, ROUNDS[2].ys[0])),
  [`M${ROUNDS[2].x + CARD} 310H990`],
]

export default function Bracket() {
  const root = useRef(null)

  useGSAP(
    () => {
      const viewport = root.current.querySelector('[data-viewport]')
      const board = root.current.querySelector('[data-board]')
      let pan = 0

      const fit = () => {
        const width = viewport.clientWidth
        const scale = Math.max(
          width < 700 ? 0.62 : 0,
          Math.min(width / BOARD.width, viewport.clientHeight / BOARD.height),
        )
        pan = Math.min(0, width - BOARD.width * scale)
        gsap.set(board, {
          scale,
          left: Math.max(0, (width - BOARD.width * scale) / 2),
          top: Math.max(0, (viewport.clientHeight - BOARD.height * scale) / 2),
        })
      }
      fit()

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=220%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefreshInit: fit,
        },
      })
      const q = gsap.utils.selector(root)

      ROUNDS.forEach((_, round) => {
        timeline
          .from(q(`[data-match="${round}"]`), { x: -60, autoAlpha: 0, stagger: 0.12, duration: 0.6 })
          .to(q(`[data-match="${round}"] [data-win]`), {
            backgroundColor: '#c6ff3d',
            color: '#07070a',
            stagger: 0.1,
            duration: 0.3,
          })
          .from(q(`[data-link="${round}"]`), { drawSVG: '0%', duration: 0.7, ease: 'none' })
      })
      timeline
        .from(q('[data-champion]'), { scale: 0, rotate: -25, duration: 0.8, ease: 'back.out(1.7)' })
        .from(q('[data-ray]'), { scale: 0, autoAlpha: 0, stagger: 0.05, duration: 0.5 }, '<0.2')
        .to({}, { duration: 0.5 })
      // on narrow screens, follow the action from left to right
      timeline.fromTo(board, { x: 0 }, { x: () => pan, ease: 'none', duration: timeline.duration() * 0.8 }, timeline.duration() * 0.15)
    },
    { scope: root },
  )

  return (
    <section ref={root} className="bg-grid flex h-svh flex-col overflow-hidden px-4 pt-24 pb-8 md:px-10">
      <div className="flex items-end justify-between">
        <h2 data-split className="text-5xl leading-[1.08] md:text-7xl">
          Road to glory
        </h2>
        <p className="eyebrow hidden text-mute md:block">Season 07 playoffs · scroll to play them out</p>
      </div>

      <div data-viewport className="relative mt-4 min-h-0 flex-1">
        <div data-board className="absolute origin-top-left" style={{ width: BOARD.width, height: BOARD.height }}>
          <svg viewBox={`0 0 ${BOARD.width} ${BOARD.height}`} className="absolute inset-0" fill="none" aria-hidden="true">
            {LINKS.map((paths, round) =>
              paths.map((d) => (
                <g key={d}>
                  <path d={d} stroke="rgb(236 233 223 / 0.14)" strokeWidth="2" />
                  <path data-link={round} d={d} stroke="#c6ff3d" strokeWidth="3" />
                </g>
              )),
            )}
          </svg>

          {ROUNDS.map((round, r) =>
            round.matches.map((match, m) => (
              <div
                key={`${round.name}-${m}`}
                data-match={r}
                className="absolute"
                style={{ left: round.x, top: round.ys[m] - 46, width: CARD }}
              >
                {m === 0 && <p className="eyebrow absolute -top-6 left-0 text-mute">{round.name}</p>}
                <ul className="clip-notch border border-bone/15 bg-panel transition-transform duration-300 hover:scale-105">
                  {match.map(([team, score, won]) => (
                    <li
                      key={team}
                      data-win={won || undefined}
                      className="flex h-[46px] items-center justify-between border-b border-bone/10 px-4 font-semibold uppercase last:border-0"
                    >
                      <span>{team}</span>
                      <span className="font-display text-xl">{score}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )),
          )}

          <div data-champion className="absolute top-[200px] left-[990px] flex h-[220px] w-[210px] flex-col items-center justify-center">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                data-ray
                className="absolute top-1/2 left-1/2 h-[2px] w-[150px] origin-left bg-gradient-to-r from-transparent via-transparent to-acid/60"
                style={{ rotate: `${i * 30}deg` }}
              />
            ))}
            <div className="clip-notch relative flex h-full w-full flex-col items-center justify-center bg-acid text-void">
              <LogoMark className="h-16 w-16" />
              <p className="eyebrow mt-3">Champions</p>
              <p className="font-display text-4xl uppercase">{bracket.champion}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
