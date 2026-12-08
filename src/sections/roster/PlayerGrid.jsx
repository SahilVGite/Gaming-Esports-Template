// Division filter animated with GSAP Flip: cards glide to their new places.
import { useRef, useState } from 'react'
import SectionHeading from '../../components/SectionHeading.jsx'
import { games, players } from '../../data/content.js'
import { Flip, gsap, ScrollTrigger, useGSAP } from '../../lib/gsap.js'
import PlayerCard from './PlayerCard.jsx'

const FILTERS = [{ id: 'all', title: 'Everyone' }, ...games]

export default function PlayerGrid() {
  const root = useRef(null)
  const before = useRef(null)
  const [filter, setFilter] = useState('all')

  const select = (id) => {
    if (id === filter) return
    const cards = root.current.querySelectorAll('[data-card]')
    gsap.killTweensOf(cards)
    gsap.set(cards, { clearProps: 'all' })
    before.current = Flip.getState(cards)
    setFilter(id)
  }

  useGSAP(
    () => {
      gsap.from('[data-card]', {
        y: 90,
        rotateX: -35,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-grid]', start: 'top 82%' },
      })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!before.current) return
      Flip.from(before.current, {
        targets: root.current.querySelectorAll('[data-card]'),
        duration: 0.7,
        ease: 'power3.inOut',
        stagger: 0.03,
        absolute: true,
        onEnter: (elements) =>
          gsap.fromTo(elements, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }),
        onLeave: (elements) => gsap.to(elements, { opacity: 0, scale: 0.4, duration: 0.4 }),
        onComplete: () => ScrollTrigger.refresh(),
      })
      before.current = null
    },
    { dependencies: [filter], scope: root },
  )

  return (
    <section ref={root} className="px-4 py-28 md:px-10">
      <SectionHeading kicker="Full squad" title="Pick your player" />

      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter by game">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => select(item.id)}
            aria-pressed={filter === item.id}
            className="eyebrow clip-notch border border-bone/20 px-5 py-3 transition-colors hover:border-acid hover:text-acid aria-pressed:border-acid aria-pressed:bg-acid aria-pressed:text-void"
          >
            {item.title}
          </button>
        ))}
      </div>

      <ul data-grid className="relative mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {players.map((player) => (
          <li
            key={player.id}
            data-card
            data-flip-id={player.id}
            className={filter === 'all' || player.game === filter ? '' : 'hidden'}
          >
            <PlayerCard player={player} />
          </li>
        ))}
      </ul>
    </section>
  )
}
