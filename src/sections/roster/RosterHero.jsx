// Cursor-reactive headline above an accordion of portraits that opens under the pointer.
import { useRef } from 'react'
import ProximityText from '../../components/ProximityText.jsx'
import { players } from '../../data/content.js'
import { useIntro } from '../../hooks/useIntro.js'

export default function RosterHero() {
  const root = useRef(null)

  useIntro((timeline) => {
    timeline
      .from('[data-glyph]', { yPercent: 120, rotate: 18, autoAlpha: 0, duration: 1, stagger: 0.04 })
      .from('[data-note]', { autoAlpha: 0, y: 20 }, 0.5)
      .fromTo(
        '[data-slice]',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'hop', stagger: 0.07 },
        0.2,
      )
  }, root)

  return (
    <section ref={root} className="flex h-svh min-h-[600px] flex-col px-4 pt-24 pb-4 md:px-10 md:pb-8">
      <h1 className="text-center text-[17vw] leading-[1.05] md:text-[11vw]">
        <ProximityText text="The roster" />
      </h1>
      <p data-note className="eyebrow mt-2 mb-6 text-center text-mute">
        Eight faces of thirty-eight<span className="hidden md:inline"> · hover to meet them</span>
      </p>

      <ul className="grid min-h-0 flex-1 grid-cols-2 grid-rows-4 gap-1 md:flex md:gap-2">
        {players.map((player) => (
          <li
            key={player.id}
            data-slice
            tabIndex={0}
            className="group relative min-w-0 flex-1 overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(.8,0,.1,1)] hover:flex-[5] focus:flex-[5]"
          >
            <img
              src={player.image}
              alt={`${player.tag}, ${player.role}`}
              className="absolute inset-0 h-full w-full scale-110 object-cover object-[50%_35%] transition duration-700 group-hover:scale-100 group-focus:scale-100 md:object-center md:grayscale md:group-hover:grayscale-0 md:group-focus:grayscale-0"
            />
            <span className="eyebrow absolute bottom-2 left-3 transition-opacity md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:rotate-180 md:[writing-mode:vertical-rl] md:group-hover:opacity-0 md:group-focus:opacity-0">
              {player.tag}
            </span>
            <span className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-gradient-to-t from-void to-transparent p-4 pt-16 whitespace-nowrap transition-transform delay-100 duration-500 group-hover:translate-y-0 group-focus:translate-y-0 md:block">
              <span className="block font-display text-4xl uppercase md:text-6xl" style={{ color: player.color }}>
                {player.tag}
              </span>
              <span className="eyebrow">{player.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
