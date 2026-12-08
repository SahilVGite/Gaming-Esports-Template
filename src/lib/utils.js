/** Path to a file in /public that also works when the site is hosted in a sub-folder. */
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`

export const art = (name) => asset(`art/${name}.webp`)

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** True for mouse / trackpad users; hover-only effects are skipped on touch screens. */
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
