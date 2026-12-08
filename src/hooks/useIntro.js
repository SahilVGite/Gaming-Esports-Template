import { useEffect, useRef } from 'react'
import { useTransition } from '../context/transition.js'
import { gsap, useGSAP } from '../lib/gsap.js'

/**
 * Entrance animation that waits for the loader / page transition to finish.
 * `build` receives a paused timeline; use from() tweens so content starts hidden.
 */
export function useIntro(build, scope) {
  const { revealed } = useTransition()
  const timeline = useRef(null)

  useGSAP(
    () => {
      timeline.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
      build(timeline.current)
    },
    { scope },
  )

  useEffect(() => {
    if (revealed) timeline.current?.play()
  }, [revealed])
}
