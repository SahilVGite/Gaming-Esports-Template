// Lazy-loads a scene module (so three.js stays out of the first bundle) and mounts it.
// `load` must resolve to a module whose default export is (hostElement, options) => dispose.
// Options are read once, so pass refs for anything that changes over time.
import { useEffect, useRef } from 'react'

export default function ThreeStage({ load, options, className }) {
  const host = useRef(null)
  const initial = useRef({ load, options })

  useEffect(() => {
    let dispose
    let cancelled = false
    initial.current.load().then(({ default: mount }) => {
      if (!cancelled) dispose = mount(host.current, initial.current.options)
    })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return <div ref={host} className={className} aria-hidden="true" />
}
