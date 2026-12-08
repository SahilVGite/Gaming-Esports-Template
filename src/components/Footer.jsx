import { useRef } from 'react'
import { brand, games, navLinks } from '../data/content.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { glideToTop } from '../lib/scroll.js'
import Marquee from './Marquee.jsx'
import ScrambleText from './ScrambleText.jsx'
import TransitionLink from './TransitionLink.jsx'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('[data-letter]', {
        yPercent: 100,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: { trigger: '[data-word]', start: 'top bottom', end: 'bottom bottom', scrub: 1 },
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-bone/10 bg-void">
      <Marquee
        items={['Play beyond the line', 'Season 08', 'Tryouts open']}
        className="bg-acid py-3 text-void"
        itemClassName="font-display text-3xl uppercase"
      />

      <div className="grid gap-12 px-6 py-16 md:grid-cols-4 md:px-10">
        <div className="md:col-span-2">
          <p className="max-w-sm text-mute">
            An independent esports organisation competing in four titles. We train hard, sleep properly and
            bring trophies home.
          </p>
          <a href={`mailto:${brand.email}`} className="mt-6 inline-block text-xl text-acid hover:underline">
            {brand.email}
          </a>
        </div>
        <div>
          <p className="eyebrow mb-5 text-mute">Pages</p>
          <ul className="space-y-3">
            {navLinks.map((link) => (
              <li key={link.to}>
                <TransitionLink to={link.to} className="uppercase hover:text-acid">
                  <ScrambleText text={link.label} />
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-5 text-mute">Divisions</p>
          <ul className="space-y-3">
            {games.map((game) => (
              <li key={game.id} className="uppercase">
                {game.title}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-word className="flex justify-center overflow-hidden px-2" aria-hidden="true">
        {brand.name.split('').map((letter, i) => (
          <span
            key={i}
            data-letter
            className="inline-block bg-gradient-to-b from-bone via-bone to-ultra bg-clip-text font-display text-[22.5vw] leading-[1.02] text-transparent"
          >
            {letter}
          </span>
        ))}
      </div>

      <div className="eyebrow flex flex-wrap justify-between gap-4 border-t border-bone/10 px-6 py-5 text-mute md:px-10">
        <span>© {YEAR} {brand.name}. Fictional demo brand.</span>
        <button type="button" onClick={glideToTop} className="eyebrow hover:text-acid">
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
