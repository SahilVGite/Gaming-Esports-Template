import { gsap, SplitText, useGSAP } from '../lib/gsap.js'
import { reducedMotion } from '../lib/utils.js'

/**
 * Declarative scroll animations. Add one of these attributes to any element inside `scope`:
 *   data-split          headline rises line by line, character by character
 *   data-fade           fade and slide up
 *   data-clip           image / box wipes open
 *   data-parallax="20"  drifts by ±20% while crossing the screen
 */
export function useReveals(scope) {
  useGSAP(
    () => {
      if (reducedMotion()) return
      const q = gsap.utils.selector(scope)

      q('[data-split]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines,chars',
          mask: 'lines',
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.chars, {
              yPercent: 115,
              rotate: 6,
              duration: 0.9,
              ease: 'power4.out',
              stagger: { amount: 0.5 },
              scrollTrigger: { trigger: el, start: 'top 88%' },
            }),
        })
      })

      q('[data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 50,
          autoAlpha: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })

      q('[data-clip]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.3,
            ease: 'hop',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          },
        )
      })

      q('[data-parallax]').forEach((el) => {
        const amount = Number(el.dataset.parallax)
        gsap.fromTo(
          el,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })
    },
    { scope },
  )
}
