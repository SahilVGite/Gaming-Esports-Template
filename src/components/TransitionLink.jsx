import { Link } from 'react-router'
import { useTransition } from '../context/transition.js'

export default function TransitionLink({ to, onClick, children, ...props }) {
  const { go } = useTransition()

  const handleClick = (event) => {
    onClick?.(event)
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (event.defaultPrevented || event.button !== 0 || modified) return
    event.preventDefault()
    go(to)
  }

  return (
    <Link to={to} onClick={handleClick} {...props}>
      {children}
    </Link>
  )
}
