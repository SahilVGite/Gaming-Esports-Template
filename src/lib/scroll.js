// Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger stays in sync.
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from './gsap.js'
import { reducedMotion } from './utils.js'

let lenis = null
let locked = false

export function initSmoothScroll() {
  ScrollTrigger.clearScrollMemory('manual')
  if (reducedMotion()) return () => {}

  lenis = new Lenis({ lerp: 0.09 })
  if (locked) lenis.stop()
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}

export function lockScroll(value) {
  locked = value
  document.documentElement.style.overflow = value ? 'hidden' : ''
  if (value) lenis?.stop()
  else lenis?.start()
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}

export function glideToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 })
  else window.scrollTo(0, 0)
}
