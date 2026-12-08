import { useRef } from 'react'
import CtaBanner from '../components/CtaBanner.jsx'
import HoverList from '../components/HoverList.jsx'
import Marquee from '../components/Marquee.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { honours, players } from '../data/content.js'
import { useReveals } from '../hooks/useReveals.js'
import PlayerGrid from '../sections/roster/PlayerGrid.jsx'
import RosterHero from '../sections/roster/RosterHero.jsx'
import Spotlight from '../sections/roster/Spotlight.jsx'

export default function Roster() {
  const root = useRef(null)
  useReveals(root)

  return (
    <div ref={root}>
      <RosterHero />
      <Marquee
        items={players.map((player) => player.tag)}
        className="border-y border-bone/15 py-6"
        itemClassName="font-display text-6xl uppercase text-outline md:text-9xl"
      />
      <Spotlight />
      <PlayerGrid />
      <section className="px-6 py-24 md:px-10">
        <SectionHeading kicker="Trophy shelf" title="Recent honours" className="mb-14" />
        <HoverList items={honours} />
      </section>
      <CtaBanner title="Think you can" text="Tryouts run every season. Show us your best VOD." to="/arena" action="Apply through the Open" />
    </div>
  )
}
