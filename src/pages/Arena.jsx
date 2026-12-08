import { useRef } from 'react'
import Marquee from '../components/Marquee.jsx'
import { useReveals } from '../hooks/useReveals.js'
import Bracket from '../sections/arena/Bracket.jsx'
import Countdown from '../sections/arena/Countdown.jsx'
import Register from '../sections/arena/Register.jsx'
import Timeline from '../sections/arena/Timeline.jsx'
import TrophyHero from '../sections/arena/TrophyHero.jsx'

export default function Arena() {
  const root = useRef(null)
  useReveals(root)

  return (
    <div ref={root}>
      <TrophyHero />
      <Countdown />
      <Bracket />
      <Marquee
        items={['$2,500,000', 'Open to everyone', '512 slots', 'Mumbai finals']}
        className="bg-ultra py-4"
        itemClassName="font-display text-4xl uppercase md:text-6xl"
      />
      <Timeline />
      <Register />
    </div>
  )
}
