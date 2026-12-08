import { useRef } from 'react'
import MagneticButton from '../components/MagneticButton.jsx'
import { useIntro } from '../hooks/useIntro.js'

export default function NotFound() {
  const root = useRef(null)

  useIntro((timeline) => {
    timeline
      .from('[data-code]', { scale: 2.5, autoAlpha: 0, duration: 0.8 })
      .to('[data-code]', { x: 'random(-18, 18)', skewX: 'random(-20, 20)', duration: 0.05, repeat: 9, repeatRefresh: true })
      .to('[data-code]', { x: 0, skewX: 0, duration: 0.1 })
      .to('[data-message]', { duration: 1, scrambleText: { text: 'You crossed the line', chars: '01<>/#_' } }, 0.2)
  }, root)

  return (
    <section ref={root} className="bg-grid flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <p data-code className="font-display text-[42vw] leading-none text-acid">
        404
      </p>
      <h1 data-message className="text-4xl md:text-6xl">
        Signal lost
      </h1>
      <MagneticButton to="/">Back to base</MagneticButton>
    </section>
  )
}
