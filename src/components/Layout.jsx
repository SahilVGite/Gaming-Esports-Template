import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { brand, navLinks } from '../data/content.js'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js'
import { initSmoothScroll, lockScroll } from '../lib/scroll.js'
import Cursor from './Cursor.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'
import PageTransition from './PageTransition.jsx'
import Preloader from './Preloader.jsx'

const FONTS = ['400 1em Anton', '400 1em "Chakra Petch"', '600 1em "Chakra Petch"']

export default function Layout() {
  const { pathname } = useLocation()
  const [fontsReady, setFontsReady] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const progress = useRef(null)

  useEffect(() => initSmoothScroll(), [])

  // pages mount only once fonts are in, so text splitting measures the right glyphs
  useEffect(() => {
    Promise.allSettled(FONTS.map((font) => document.fonts.load(font))).then(() => setFontsReady(true))
  }, [])

  useEffect(() => {
    lockScroll(!loaded)
    if (loaded) {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    }
  }, [loaded])

  useEffect(() => {
    const page = navLinks.find((link) => link.to === pathname)?.label ?? 'Not found'
    document.title = `${page} · ${brand.name} Esports`
  }, [pathname])

  useGSAP(() => {
    gsap.to(progress.current, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
  })

  return (
    <PageTransition loaded={loaded}>
      <Navbar />
      {fontsReady && (
        <>
          <main>
            <Outlet />
          </main>
          {/* remounted per page so its triggers are measured after that page's pinned sections */}
          <Footer key={pathname} />
        </>
      )}
      {!loaded && <Preloader onDone={() => setLoaded(true)} />}
      <div ref={progress} className="fixed inset-x-0 top-0 z-[75] h-0.5 origin-left scale-x-0 bg-acid" />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </PageTransition>
  )
}
