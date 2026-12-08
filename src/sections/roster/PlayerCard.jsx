// Holographic collectible card: tilts toward the pointer, flips on click.
import { useState } from 'react'

const tilt = (event) => {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height
  card.style.setProperty('--rx', `${(0.5 - y) * 18}deg`)
  card.style.setProperty('--ry', `${(x - 0.5) * 22}deg`)
  card.style.setProperty('--mx', `${x * 100}%`)
  card.style.setProperty('--my', `${y * 100}%`)
  card.style.setProperty('--glare', '1')
}

const reset = (event) => {
  for (const name of ['--rx', '--ry', '--glare']) event.currentTarget.style.removeProperty(name)
}

export default function PlayerCard({ player }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <button
      type="button"
      data-cursor="Flip"
      aria-pressed={flipped}
      aria-label={`${player.tag}: ${flipped ? 'hide' : 'show'} career stats`}
      onClick={() => setFlipped((value) => !value)}
      onPointerMove={tilt}
      onPointerLeave={reset}
      className="block aspect-[4/5] w-full text-left [perspective:900px]"
    >
      <span className="block h-full w-full transition-transform duration-200 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d]">
        <span
          className="relative block h-full w-full transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] [transform-style:preserve-3d]"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          <span className="clip-notch absolute inset-0 block overflow-hidden [backface-visibility:hidden]">
            <img src={player.image} alt="" className="h-full w-full object-cover" />
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_20%,rgb(255_0_150/0.55)_36%,rgb(0_255_255/0.55)_50%,rgb(200_255_60/0.55)_64%,transparent_80%)] bg-[length:260%_260%] bg-[position:var(--mx,50%)_var(--my,50%)] opacity-[var(--glare,0)] mix-blend-color-dodge transition-opacity duration-300" />
            <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgb(255_255_255/0.35),transparent_45%)] opacity-[var(--glare,0)] mix-blend-overlay transition-opacity duration-300" />
            <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-void via-void/70 to-transparent p-5 pt-14">
              <span className="block font-display text-3xl uppercase md:text-5xl" style={{ color: player.color }}>
                {player.tag}
              </span>
              <span className="eyebrow text-mute">{player.role}</span>
            </span>
          </span>

          <span
            className="clip-notch absolute inset-0 flex flex-col justify-between bg-panel p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={{ boxShadow: `inset 0 0 0 1px ${player.color}66, inset 0 0 60px ${player.color}22` }}
          >
            <span>
              <span className="block font-display text-3xl uppercase" style={{ color: player.color }}>
                {player.tag}
              </span>
              <span className="text-sm text-mute">{player.name}</span>
            </span>
            <span className="block space-y-2">
              {Object.entries(player.stats).map(([label, value]) => (
                <span key={label} className="eyebrow flex items-center gap-2">
                  <span className="w-20">{label}</span>
                  <span className="h-1.5 flex-1 bg-bone/10">
                    <span className="block h-full" style={{ width: `${value}%`, background: player.color }} />
                  </span>
                </span>
              ))}
            </span>
            <span className="flex justify-between">
              <span>
                <span className="eyebrow block text-mute">K/D</span>
                <span className="font-display text-2xl">{player.kd}</span>
              </span>
              <span className="text-right">
                <span className="eyebrow block text-mute">Wins</span>
                <span className="font-display text-2xl">{player.wins}</span>
              </span>
            </span>
          </span>
        </span>
      </span>
    </button>
  )
}
