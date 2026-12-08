// The brand name is a window onto the video. Scrolling flies through the letter "I".
// Replace public/media/reel.mp4 with your own footage; nothing else needs to change.
import { useId, useRef } from 'react'
import { brand } from '../../data/content.js'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap.js'
import { asset } from '../../lib/utils.js'

export default function VideoMask() {
  const root = useRef(null)
  const maskId = useId()

  useGSAP(
    () => {
      const svg = root.current.querySelector('svg')
      const text = root.current.querySelector('[data-mask-text]')
      const video = root.current.querySelector('video')
      const zoom = { progress: 0 }
      let origin = { x: 0, y: 0 }

      const apply = () => {
        const scale = Math.pow(45, zoom.progress)
        text.setAttribute(
          'transform',
          `translate(${origin.x} ${origin.y}) scale(${scale}) translate(${-origin.x} ${-origin.y})`,
        )
      }

      const layout = () => {
        const width = root.current.clientWidth
        const height = root.current.clientHeight
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
        text.removeAttribute('transform')
        text.setAttribute('font-size', '100')
        const size = Math.min((width * 0.92 * 100) / text.getComputedTextLength(), height * 0.7)
        text.setAttribute('font-size', String(size))
        text.setAttribute('x', String(width / 2))
        text.setAttribute('y', String(height / 2 + size * 0.36))
        const stem = text.getExtentOfChar(brand.name.indexOf('I'))
        origin = { x: stem.x + stem.width / 2, y: height / 2 }
        apply()
      }
      layout()

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: '+=400%',
        onToggle: (self) => (self.isActive ? video.play().catch(() => {}) : video.pause()),
      })

      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=220%',
            pin: true,
            scrub: 0.6,
            onRefresh: layout,
          },
        })
        .fromTo(video, { scale: 1.3 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .to('[data-mask-note]', { autoAlpha: 0, duration: 0.1 }, 0)
        .to(zoom, { progress: 1, duration: 0.68, ease: 'power1.in', onUpdate: apply }, 0.04)
        .to(svg, { autoAlpha: 0, duration: 0.08 }, 0.66)
        .fromTo('[data-shade]', { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.7)
        .from('[data-caption] [data-line]', { yPercent: 115, stagger: 0.05, duration: 0.16 }, 0.74)
        .from('[data-caption] [data-sub]', { autoAlpha: 0, y: 24, duration: 0.1 }, 0.86)
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-svh overflow-hidden" aria-label="Season showreel">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={asset('media/reel.mp4')}
        poster={asset('media/reel-poster.webp')}
        muted
        loop
        playsInline
        preload="auto"
      />
      <div data-shade className="absolute inset-0 bg-void/55 opacity-0" />

      <div data-caption className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <h2 className="text-[13vw] leading-[1.05] md:text-[8vw]">
          {['Every frame', 'is a decision'].map((line) => (
            <span key={line} className="block overflow-hidden">
              <span data-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h2>
        <p data-sub className="mt-6 max-w-md">
          At 240 frames a second there is no time to think. So we do the thinking before the match starts.
        </p>
      </div>

      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="#fff" />
            <text data-mask-text textAnchor="middle" fontFamily="Anton" fill="#000">
              {brand.name}
            </text>
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="#07070a" mask={`url(#${maskId})`} />
      </svg>

      <div data-mask-note className="eyebrow absolute inset-x-6 top-24 flex justify-between text-mute md:inset-x-10">
        <span>Season 08 showreel</span>
        <span>Scroll to dive in</span>
      </div>
    </section>
  )
}
