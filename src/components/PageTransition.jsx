// Shutter-style page transition. Cover the screen, swap the route, uncover.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { TransitionContext } from '../context/transition.js'
import { brand, navLinks } from '../data/content.js'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { glideToTop, lockScroll, scrollToTop } from '../lib/scroll.js'
import { reducedMotion } from '../lib/utils.js'

const COLUMNS = 5

export default function PageTransition({ loaded, children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [covered, setCovered] = useState(false)
  const overlay = useRef(null)
  const label = useRef(null)
  const pending = useRef(false)
  const previousPath = useRef(pathname)

  const go = useCallback(
    (to) => {
      if (pending.current) return
      if (to === pathname) return glideToTop()
      pending.current = true
      lockScroll(true)
      label.current.textContent = navLinks.find((link) => link.to === to)?.label ?? brand.name

      const swap = () => {
        setCovered(true)
        scrollToTop()
        navigate(to)
      }
      if (reducedMotion()) return swap()

      const columns = overlay.current.querySelectorAll('[data-col]')
      gsap
        .timeline({ onComplete: swap })
        .set(overlay.current, { autoAlpha: 1 })
        .fromTo(
          columns,
          { scaleY: 0, transformOrigin: '50% 100%' },
          { scaleY: 1, duration: 0.6, ease: 'hop', stagger: 0.05 },
        )
        .fromTo(label.current, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'power4.out' }, '-=0.25')
    },
    [navigate, pathname],
  )

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    scrollToTop()
    // give the new page a moment to lay out before ScrollTrigger measures it
    gsap.delayedCall(0.15, () => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    })

    const uncovered = () => {
      pending.current = false
      lockScroll(false)
    }
    // browser back / forward, or reduced motion: nothing to animate
    if (!pending.current || reducedMotion()) {
      uncovered()
      gsap.delayedCall(0, () => setCovered(false))
      return
    }

    const columns = overlay.current.querySelectorAll('[data-col]')
    gsap
      .timeline({ delay: 0.3 })
      .to(label.current, { yPercent: -110, duration: 0.4, ease: 'power3.in' })
      .to(columns, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.7, ease: 'hop', stagger: 0.05 })
      .add(() => setCovered(false), '-=0.45')
      .set(overlay.current, { autoAlpha: 0 })
      .add(uncovered)
  }, [pathname])

  const value = useMemo(() => ({ revealed: loaded && !covered, go }), [loaded, covered, go])

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div ref={overlay} className="pointer-events-none invisible fixed inset-0 z-[80]" aria-hidden="true">
        <div className="flex h-full">
          {Array.from({ length: COLUMNS }, (_, i) => (
            <div key={i} data-col className="h-full flex-1 scale-y-0 bg-acid" style={{ marginRight: -1 }} />
          ))}
        </div>
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="overflow-hidden">
            <p ref={label} className="font-display text-[16vw] leading-[1.1] text-void uppercase" />
          </div>
        </div>
      </div>
    </TransitionContext.Provider>
  )
}
