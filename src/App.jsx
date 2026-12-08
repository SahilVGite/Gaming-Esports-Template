import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

function App() {
  const container = useRef(null)

  useGSAP(
    () => {
      gsap.from('.reveal', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
      })
    },
    { scope: container },
  )

  return (
    <main
      ref={container}
      className="flex min-h-svh flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center text-white"
    >
      <h1 className="reveal text-4xl font-bold uppercase tracking-tight sm:text-6xl">
        Gaming Esports Template
      </h1>
      <p className="reveal text-lg text-neutral-400">
        React, Tailwind CSS and GSAP are ready.
      </p>
    </main>
  )
}

export default App
