import { useRef } from 'react'
import CtaBanner from '../components/CtaBanner.jsx'
import { useReveals } from '../hooks/useReveals.js'
import Carousel3D from '../sections/games/Carousel3D.jsx'
import GameFeatures from '../sections/games/GameFeatures.jsx'
import GamesHero from '../sections/games/GamesHero.jsx'
import Loadout from '../sections/games/Loadout.jsx'

export default function Games() {
  const root = useRef(null)
  useReveals(root)

  return (
    <div ref={root}>
      <GamesHero />
      <Carousel3D />
      <GameFeatures />
      <Loadout />
      <CtaBanner title="Meet the squad" text="The people holding those controllers." to="/roster" action="View the roster" />
    </div>
  )
}
