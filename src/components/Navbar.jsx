import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { brand, navLinks } from '../data/content.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { lockScroll } from '../lib/scroll.js'
import { LogoMark } from './Logo.jsx'
import ScrambleText from './ScrambleText.jsx'
import TransitionLink from './TransitionLink.jsx'

export default function Navbar() {
  const { pathname } = useLocation()
  // remember which page the menu was opened on: any navigation, including Back, closes it
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === pathname
  const root = useRef(null)
  const menu = useRef(null)

  // hide on the way down, bring back on the way up
  useEffect(() => {
    const bar = root.current.querySelector('[data-bar]')
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      gsap.to(bar, { yPercent: y > last && y > 200 ? -110 : 0, duration: 0.45, ease: 'power3.out', overwrite: true })
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useGSAP(
    () => {
      const origin = 'at calc(100% - 2.5rem) 2.5rem'
      menu.current = gsap
        .timeline({ paused: true })
        .set('[data-menu]', { visibility: 'visible' })
        .fromTo(
          '[data-menu]',
          { clipPath: `circle(0% ${origin})` },
          { clipPath: `circle(150% ${origin})`, duration: 0.8, ease: 'hop' },
          0,
        )
        .from('[data-menu-link]', { yPercent: 110, stagger: 0.07, duration: 0.6, ease: 'power4.out' }, 0.4)
    },
    { scope: root },
  )

  useEffect(() => {
    if (open) menu.current.timeScale(1).play()
    else menu.current.timeScale(1.6).reverse()
  }, [open])

  const toggle = (value) => {
    setOpenOn(value ? pathname : null)
    lockScroll(value)
  }

  const closeMenu = () => open && toggle(false)

  return (
    <header ref={root}>
      <div data-bar className="fixed inset-x-0 top-0 z-[70] flex items-center justify-between px-5 py-4 md:px-10">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/80 to-transparent" />
        <TransitionLink to="/" onClick={closeMenu} className="relative flex items-center gap-3">
          <LogoMark className="h-8 w-8 text-acid" />
          <span className="font-display text-2xl tracking-wide">{brand.name}</span>
        </TransitionLink>

        <nav className="relative hidden items-center gap-10 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <TransitionLink
              key={link.to}
              to={link.to}
              aria-current={pathname === link.to ? 'page' : undefined}
              className="eyebrow group relative py-2 aria-[current=page]:text-acid"
            >
              <ScrambleText text={link.label} />
              <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-acid transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
            </TransitionLink>
          ))}
        </nav>

        <TransitionLink
          to="/arena"
          className="eyebrow clip-notch relative hidden border border-acid/60 px-6 py-3 text-acid transition-colors hover:bg-acid hover:text-void md:block"
        >
          <ScrambleText text="Enter the Open" />
        </TransitionLink>

        <button
          type="button"
          onClick={() => toggle(!open)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="relative z-10 flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span className={`h-0.5 w-7 bg-bone transition-transform ${open ? 'translate-y-1 rotate-45' : ''}`} />
          <span className={`h-0.5 w-7 bg-bone transition-transform ${open ? '-translate-y-1 -rotate-45' : ''}`} />
        </button>
      </div>

      <div data-menu className="invisible fixed inset-0 z-[65] flex flex-col justify-center bg-panel px-8 md:hidden">
        <nav aria-label="Mobile">
          {navLinks.map((link, i) => (
            <div key={link.to} className="overflow-hidden border-b border-bone/10">
              <TransitionLink
                data-menu-link
                to={link.to}
                onClick={closeMenu}
                className="flex items-baseline justify-between py-4 font-display text-6xl uppercase"
              >
                {link.label}
                <span className="eyebrow text-acid">0{i + 1}</span>
              </TransitionLink>
            </div>
          ))}
        </nav>
      </div>
    </header>
  )
}
