// A ring of posters in 3D. Scroll turns it; drag spins it further.
import { useRef } from 'react'
import { games } from '../../data/content.js'
import { gsap, Observer, ScrollTrigger, useGSAP } from '../../lib/gsap.js'

const CARDS = [...games, ...games]
const STEP = 360 / CARDS.length

export default function Carousel3D() {
  const root = useRef(null)

  useGSAP(
    () => {
      const ring = root.current.querySelector('[data-ring]')
      const cards = gsap.utils.toArray('[data-card]')
      const title = root.current.querySelector('[data-title]')
      const genre = root.current.querySelector('[data-genre]')
      const state = { scroll: 0, drag: 0, angle: -90, active: -1 }

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: '+=250%',
        pin: true,
        onUpdate: (self) => (state.scroll = self.progress * -360),
      })

      Observer.create({
        target: root.current,
        type: 'touch,pointer',
        dragMinimum: 3,
        onDrag: (self) => (state.drag += self.deltaX * 0.28),
      })

      const render = () => {
        state.angle += (state.scroll + state.drag - state.angle) * 0.08
        ring.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(-5deg) rotateY(${state.angle}deg)`
        cards.forEach((card, i) => {
          const facing = Math.cos(((i * STEP + state.angle) * Math.PI) / 180)
          card.style.opacity = 0.18 + Math.max(0, facing) ** 3 * 0.82
        })
        const front = gsap.utils.wrap(0, CARDS.length, Math.round(-state.angle / STEP)) % games.length
        if (front === state.active) return
        state.active = front
        const game = games[front]
        gsap.to(title, { duration: 0.5, overwrite: true, scrambleText: { text: game.title.toUpperCase(), chars: 'upperCase' } })
        genre.textContent = `${game.genre} · ${game.rank}`
        genre.style.color = game.color
      }
      gsap.ticker.add(render)
      return () => gsap.ticker.remove(render)
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      data-cursor="Drag"
      className="relative flex h-svh touch-pan-y flex-col items-center justify-center overflow-hidden select-none"
    >
      <p className="eyebrow absolute top-24 text-acid">Spin the roster of titles</p>

      <div className="relative h-[42svh] w-[170px] [--radius:240px] [perspective:1600px] md:h-[52svh] md:w-[300px] md:[--radius:440px]">
        <div data-ring className="absolute inset-0 [transform-style:preserve-3d]">
          {CARDS.map((game, i) => (
            <div
              key={i}
              data-card
              className="clip-notch absolute inset-0 overflow-hidden"
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--radius))` }}
            >
              <img src={game.image} alt={i < games.length ? game.title : ''} draggable="false" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 text-center">
        <h2 data-title className="text-5xl leading-[1.08] md:text-7xl">
          {games[0].title}
        </h2>
        <p data-genre className="eyebrow mt-2" />
      </div>
    </section>
  )
}
