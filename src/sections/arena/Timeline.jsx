// Season path that draws as you scroll, with a marker riding the tip of the line.
import { useRef } from 'react'
import SectionHeading from '../../components/SectionHeading.jsx'
import { schedule } from '../../data/content.js'
import { gsap, useGSAP } from '../../lib/gsap.js'

const ROW = 320
const PATH = 'M100 0C100 70 170 80 170 160S30 390 30 480S170 710 170 800S30 1030 30 1120S100 1210 100 1280'

export default function Timeline() {
  const root = useRef(null)

  useGSAP(
    () => {
      const scrollTrigger = { trigger: '[data-track]', start: 'top 55%', end: 'bottom 55%', scrub: 0.4 }
      gsap.from('[data-path]', { drawSVG: '0%', ease: 'none', scrollTrigger: { ...scrollTrigger } })
      gsap.to('[data-marker]', {
        motionPath: { path: '[data-path]', align: '[data-path]', alignOrigin: [0.5, 0.5] },
        ease: 'none',
        scrollTrigger: { ...scrollTrigger },
      })
      gsap.utils.toArray('[data-event]').forEach((event, i) => {
        gsap.from(event, {
          x: i % 2 ? -90 : 90,
          rotateY: i % 2 ? 30 : -30,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: event, start: 'top 75%', toggleActions: 'play none none reverse' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="overflow-hidden px-6 py-28 md:px-10">
      <SectionHeading kicker="Season 08" title="The road ahead" className="text-center" />

      <div data-track className="relative mx-auto mt-16 max-w-5xl">
        <svg
          width="200"
          height={ROW * schedule.length}
          viewBox={`0 0 200 ${ROW * schedule.length}`}
          className="absolute top-0 left-1/2 hidden -translate-x-1/2 overflow-visible md:block"
          fill="none"
          aria-hidden="true"
        >
          <path d={PATH} stroke="rgb(236 233 223 / 0.14)" strokeWidth="2" strokeDasharray="4 8" />
          <path data-path d={PATH} stroke="#c6ff3d" strokeWidth="3" />
          <g data-marker>
            <circle r="22" fill="#c6ff3d" opacity="0.2" />
            <circle r="9" fill="#c6ff3d" />
          </g>
        </svg>

        <ol>
          {schedule.map((item, i) => (
            <li
              key={item.title}
              className={`flex items-center [perspective:1000px] ${i % 2 ? 'md:justify-start' : 'md:justify-end'}`}
              style={{ minHeight: ROW }}
            >
              <div
                data-event
                className="clip-notch group w-full border border-bone/10 bg-panel p-7 transition-colors duration-300 hover:border-acid md:w-[36%]"
              >
                <p className="font-display text-5xl text-outline transition-colors group-hover:text-acid">{item.date}</p>
                <h3 className="mt-3 text-3xl leading-[1.1]">{item.title}</h3>
                <p className="eyebrow mt-2 text-acid">{item.place}</p>
                <p className="mt-3 text-mute">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
