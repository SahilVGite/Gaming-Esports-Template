import { useRef } from 'react'
import CtaBanner from '../components/CtaBanner.jsx'
import HoverList from '../components/HoverList.jsx'
import Marquee from '../components/Marquee.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { games, stories } from '../data/content.js'
import { useReveals } from '../hooks/useReveals.js'
import GamesRail from '../sections/home/GamesRail.jsx'
import Hero from '../sections/home/Hero.jsx'
import Manifesto from '../sections/home/Manifesto.jsx'
import Pillars from '../sections/home/Pillars.jsx'
import Stats from '../sections/home/Stats.jsx'
import VideoMask from '../sections/home/VideoMask.jsx'

export default function Home() {
  const root = useRef(null)
  useReveals(root)

  return (
    <div ref={root}>
      <Hero />

      <div className="relative z-10 py-10">
        <Marquee
          items={games.map((game) => game.title)}
          className="-rotate-2 scale-105 bg-acid py-3 text-void"
          itemClassName="font-display text-4xl uppercase md:text-6xl"
        />
        <Marquee
          items={['Winter Major champions', '47 trophies', 'Tryouts open']}
          direction={-1}
          className="-mt-3 rotate-1 scale-105 border-y border-bone/20 bg-void py-3"
          itemClassName="font-display text-3xl uppercase text-outline md:text-5xl"
        />
      </div>

      <VideoMask />
      <GamesRail />
      <Manifesto />
      <Stats />
      <Pillars />

      <section className="px-6 py-28 md:px-10">
        <SectionHeading kicker="Newsroom" title="Latest drops" className="mb-14" />
        <HoverList items={stories} />
      </section>

      <CtaBanner
        title="Join the line"
        text="Open qualifiers for the Voidline Open start in January. Bring four friends and a plan."
        to="/arena"
        action="Register your squad"
      />
    </div>
  )
}
