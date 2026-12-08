import { createContext, useContext } from 'react'

/**
 * revealed: true once the loader / page-transition curtain is out of the way
 * go(path): navigate with the curtain animation
 */
export const TransitionContext = createContext({ revealed: false, go: () => {} })

export const useTransition = () => useContext(TransitionContext)
