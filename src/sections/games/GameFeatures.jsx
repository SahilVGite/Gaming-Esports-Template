import DistortImage from '../../components/DistortImage.jsx'
import { games, players } from '../../data/content.js'

export default function GameFeatures() {
  return (
    <section className="space-y-32 px-6 py-32 md:space-y-52 md:px-10">
      {games.map((game, i) => {
        const squad = players.filter((player) => player.game === game.id)
        return (
          <article key={game.id} className="relative grid items-center gap-10 md:grid-cols-12">
            <div className={`relative md:col-span-6 ${i % 2 ? 'md:order-2 md:col-start-7' : ''}`}>
              <div data-clip data-cursor="Ripple" className="clip-notch">
                <DistortImage src={game.image} alt={`${game.title} key art`} className="aspect-[4/5]" />
              </div>
            </div>

            <div className={`md:col-span-5 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}>
              <span
                data-parallax="45"
                aria-hidden="true"
                className="text-outline pointer-events-none block font-display text-[9rem] leading-none md:text-[13rem]"
              >
                0{i + 1}
              </span>
              <p data-fade className="eyebrow -mt-10" style={{ color: game.color }}>
                {game.genre}
              </p>
              <h2 data-split className="mt-3 text-6xl leading-[1.08] md:text-8xl">
                {game.title}
              </h2>
              <p data-fade className="mt-5 text-mute">
                {game.blurb}
              </p>

              <dl data-fade className="mt-8 grid grid-cols-2 border-y border-bone/15 py-5">
                <div>
                  <dt className="eyebrow text-mute">Standing</dt>
                  <dd className="mt-1 font-display text-3xl uppercase">{game.rank}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-mute">Lineup</dt>
                  <dd className="mt-1 font-display text-3xl uppercase">{game.squad}</dd>
                </div>
              </dl>

              <ul data-fade className="mt-6 flex gap-2">
                {squad.map((player) => (
                  <li
                    key={player.id}
                    className="group relative h-20 w-20 overflow-hidden rounded-full border transition-[width] duration-500 hover:w-48"
                    style={{ borderColor: player.color }}
                  >
                    <img src={player.image} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
                    <span className="eyebrow absolute inset-0 flex items-center justify-center bg-void/60 opacity-0 transition-opacity group-hover:opacity-100">
                      {player.tag}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        )
      })}
    </section>
  )
}
