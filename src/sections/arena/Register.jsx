// Front-end only demo form. Send `new FormData(event.target)` to your backend in `submit`.
import { useRef, useState } from 'react'
import MagneticButton from '../../components/MagneticButton.jsx'
import { games } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'
import { reducedMotion } from '../../lib/utils.js'

const FIELD = 'peer w-full border-b-2 border-bone/20 bg-transparent py-3 text-xl outline-none focus:border-transparent'

function Field({ label, children }) {
  return (
    <label data-fade className="relative block">
      <span className="eyebrow text-mute">{label}</span>
      {children}
      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-acid transition-transform duration-500 peer-focus:scale-x-100" />
    </label>
  )
}

export default function Register() {
  const root = useRef(null)
  const [squad, setSquad] = useState('')

  const burst = (x, y) => {
    if (reducedMotion()) return
    const colors = ['#c6ff3d', '#7a5cff', '#ff4b2b', '#38e1ff', '#ece9df']
    for (let i = 0; i < 90; i++) {
      const bit = document.createElement('span')
      bit.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${gsap.utils.random(5, 12)}px;height:${gsap.utils.random(8, 20)}px;background:${colors[i % colors.length]};pointer-events:none;z-index:20`
      root.current.appendChild(bit)
      gsap.to(bit, {
        duration: gsap.utils.random(1.3, 2.4),
        physics2D: { velocity: gsap.utils.random(280, 850), angle: gsap.utils.random(195, 345), gravity: 900 },
        rotation: gsap.utils.random(-540, 540),
        opacity: 0,
        ease: 'none',
        onComplete: () => bit.remove(),
      })
    }
  }

  const submit = (event) => {
    event.preventDefault()
    const rect = root.current.getBoundingClientRect()
    const button = event.nativeEvent.submitter.getBoundingClientRect()
    burst(button.left - rect.left + button.width / 2, button.top - rect.top)
    setSquad(new FormData(event.target).get('squad').trim())
  }

  useGSAP(
    () => {
      if (!squad) return
      gsap.from('[data-success] > *', { y: 40, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' })
      gsap.from('[data-check]', { drawSVG: '0%', duration: 0.9, delay: 0.2, ease: 'power2.inOut' })
    },
    { dependencies: [squad], scope: root },
  )

  return (
    <section ref={root} id="register" className="relative grid gap-14 overflow-hidden px-6 py-28 md:grid-cols-2 md:px-10">
      <div>
        <p data-fade className="eyebrow text-acid">
          Open qualifiers
        </p>
        <h2 data-split className="mt-3 text-7xl leading-[1.08] md:text-[8vw]">
          Lock in your squad
        </h2>
        <p data-fade className="mt-6 max-w-md text-mute">
          Any rank, any region. 512 slots, first come first served. Entry is free.
        </p>
      </div>

      {squad ? (
        <div data-success className="flex flex-col items-start justify-center" role="status">
          <svg viewBox="0 0 100 100" className="h-28 w-28" fill="none" stroke="#c6ff3d" strokeWidth="6" aria-hidden="true">
            <path data-check d="M50 5L89 27.500V72.500L50 95L11 72.500V27.500ZM30 51L44 65L72 37" />
          </svg>
          <h3 className="mt-6 text-5xl leading-[1.1] break-all">{squad}</h3>
          <p className="mt-2 text-xl">Your squad is locked in.</p>
          <p className="mt-2 text-sm text-mute">Demo form: nothing was sent or stored.</p>
          <button type="button" onClick={() => setSquad('')} className="eyebrow mt-8 text-acid hover:underline">
            Register another
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid content-center gap-8">
          <Field label="Squad name">
            <input name="squad" required maxLength={24} pattern=".*\S.*" autoComplete="off" className={FIELD} />
          </Field>
          <Field label="Captain gamertag">
            <input name="captain" required maxLength={24} autoComplete="nickname" className={FIELD} />
          </Field>
          <div className="grid gap-8 md:grid-cols-2">
            <Field label="Game">
              <select name="game" className={FIELD}>
                {games.map((game) => (
                  <option key={game.id} value={game.id} className="bg-panel">
                    {game.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Region">
              <select name="region" className={FIELD}>
                {['Asia', 'Europe', 'Americas', 'Africa', 'Oceania'].map((region) => (
                  <option key={region} className="bg-panel">
                    {region}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div data-fade>
            <MagneticButton type="submit" className="w-full">
              Claim your slot
            </MagneticButton>
          </div>
        </form>
      )}
    </section>
  )
}
