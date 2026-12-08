import { useEffect, useRef, useState } from 'react'
import { majorDate } from '../../data/content.js'
import { gsap } from '../../lib/gsap.js'

const remaining = () => {
  const seconds = Math.max(0, Math.floor((new Date(majorDate).getTime() - Date.now()) / 1000))
  return {
    total: seconds,
    units: [
      ['Days', Math.floor(seconds / 86400)],
      ['Hours', Math.floor(seconds / 3600) % 24],
      ['Minutes', Math.floor(seconds / 60) % 60],
      ['Seconds', seconds % 60],
    ],
  }
}

/** A digit that flips in whenever it changes. */
function Digit({ value }) {
  const ref = useRef(null)

  useEffect(() => {
    const tween = gsap.fromTo(
      ref.current,
      { rotateX: -95, yPercent: 35, opacity: 0 },
      { rotateX: 0, yPercent: 0, opacity: 1, duration: 0.55, ease: 'back.out(2)' },
    )
    return () => tween.kill()
  }, [value])

  return (
    <span ref={ref} className="inline-block origin-bottom">
      {value}
    </span>
  )
}

export default function Countdown() {
  const [time, setTime] = useState(remaining)

  useEffect(() => {
    const id = setInterval(() => setTime(remaining()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <section className="border-y border-bone/10 px-4 py-24 text-center md:px-10">
      <p data-fade className="eyebrow text-acid">
        {time.total ? 'Grand final begins in' : 'The grand final is live'}
      </p>
      <div data-fade className="mt-10 grid grid-cols-4 gap-2 md:gap-5" role="timer">
        {time.units.map(([label, value]) => (
          <div key={label} className="clip-notch border border-bone/10 bg-panel py-6 transition-colors hover:border-acid hover:text-acid md:py-12">
            <p className="font-display text-[13vw] leading-none tabular-nums [perspective:500px] md:text-[10vw]">
              {String(value)
                .padStart(2, '0')
                .split('')
                .map((digit, i) => (
                  <Digit key={i} value={digit} />
                ))}
            </p>
            <p className="eyebrow mt-3 !text-[0.6rem] text-mute md:!text-xs">{label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
