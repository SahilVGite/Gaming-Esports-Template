// A statement that lights up word by word, with picture "pills" that open mid-sentence.
import { useRef } from 'react'
import { games, players, stories } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'

const COPY = [
  "We don't wait for the meta.",
  games[0].image,
  'We write it. Four arenas,',
  players[1].image,
  'thirty-eight athletes',
  stories[0].image,
  'and one signal that refuses to drop.',
]

const TOKENS = COPY.flatMap((part) => (part.includes('/') ? [{ image: part }] : part.split(' ').map((word) => ({ word }))))

export default function Manifesto() {
  const root = useRef(null)

  useGSAP(
    () => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: '[data-copy]', start: 'top 82%', end: 'bottom 48%', scrub: 0.5 },
      })
      gsap.utils.toArray('[data-token]').forEach((token, i) => {
        if (token.tagName === 'IMG') {
          timeline.fromTo(
            token,
            { clipPath: 'inset(0% 50% 0% 50% round 99px)', scale: 1.4 },
            { clipPath: 'inset(0% 0% 0% 0% round 99px)', scale: 1, duration: 2.5, ease: 'power2.out' },
            i * 0.5,
          )
        } else {
          timeline.fromTo(token, { opacity: 0.12, y: 12 }, { opacity: 1, y: 0, duration: 1.2 }, i * 0.5)
        }
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="bg-grid px-6 py-32 md:px-10 md:py-52">
      <p className="eyebrow mb-10 text-center text-acid">The creed</p>
      <p
        data-copy
        className="mx-auto max-w-6xl text-center font-display text-4xl leading-[1.35] uppercase md:text-7xl md:leading-[1.3]"
      >
        {TOKENS.map((token, i) =>
          token.image ? (
            <img
              key={i}
              data-token
              src={token.image}
              alt=""
              className="mx-[0.15em] inline-block h-[0.85em] w-[1.9em] object-cover align-[-0.05em]"
            />
          ) : (
            <span key={i}>
              <span data-token className="inline-block">
                {token.word}
              </span>{' '}
            </span>
          ),
        )}
      </p>
    </section>
  )
}
