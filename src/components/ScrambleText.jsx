import { useRef } from 'react'
import { gsap } from '../lib/gsap.js'

/** Text that "decodes" when its closest link or button is hovered. */
export default function ScrambleText({ text }) {
  const ref = useRef(null)

  const play = () => {
    gsap.to(ref.current, {
      duration: 0.6,
      overwrite: true,
      scrambleText: { text, chars: 'upperCase', speed: 0.7 },
    })
  }

  return (
    <span className="relative inline-block whitespace-nowrap" onPointerEnter={play}>
      <span className="invisible">{text}</span>
      <span ref={ref} className="absolute inset-0">
        {text}
      </span>
    </span>
  )
}
