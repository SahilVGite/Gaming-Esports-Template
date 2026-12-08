// Pinned 3D teardown of the team controller.
import { useRef, useState } from 'react'
import { ScrollTrigger, useGSAP } from '../../lib/gsap.js'
import ThreeStage from '../../three/ThreeStage.jsx'

const loadScene = () => import('../../three/controllerScene.js')

// anchor = "layer,x,y" in the controller model; side = which way the callout points
const CALLOUTS = [
  { anchor: 'sticks,0.8,0.1', title: 'Magnetic sticks', note: 'No drift, ever', side: 'right' },
  { anchor: 'inputs,-1.62,0.85', title: 'Optical switches', note: '0.2ms actuation', side: 'left' },
  { anchor: 'plate,2.1,-1.1', title: 'Swap faceplate', note: 'Per-player grip', side: 'right' },
  { anchor: 'board,-0.6,-0.05', title: '8K polling board', note: 'Tuned firmware', side: 'left' },
  { anchor: 'power,0.75,0.42', title: '40-hour cell', note: 'Charges in 55 min', side: 'right' },
  { anchor: 'shell,-2.2,-1.1', title: 'Moulded shell', note: 'From a hand scan', side: 'left' },
]

const STAGES = [
  { title: 'The team pad', text: 'Every athlete gets one built to their hands. Drag it around, then keep scrolling.' },
  { title: 'Torn down', text: 'Six layers, nothing stock. Each part is picked to remove a millisecond or a doubt.' },
  { title: 'Locked in', text: 'Back together, calibrated and sealed in the case with a name on it.' },
]

export default function Loadout() {
  const root = useRef(null)
  const progress = useRef(0)
  const labels = useRef([])
  const [stage, setStage] = useState(0)

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: '+=260%',
        pin: true,
        onUpdate: (self) => {
          progress.current = self.progress
          setStage(self.progress < 0.18 ? 0 : self.progress < 0.8 ? 1 : 2)
        },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="bg-grid relative h-svh overflow-hidden select-none" aria-label="Pro controller teardown">
      <ThreeStage load={loadScene} options={{ progress, events: root, labels }} className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block">
        {CALLOUTS.map((callout, i) => (
          <div
            key={callout.title}
            ref={(element) => {
              labels.current[i] = element
            }}
            data-anchor={callout.anchor}
            className="absolute top-0 left-0 opacity-0"
          >
            <span className="absolute -top-1 -left-1 h-2 w-2 rounded-full bg-acid shadow-[0_0_12px_3px_rgb(198_255_61/0.6)]" />
            <div
              className={`absolute -top-px flex items-start gap-3 whitespace-nowrap ${
                callout.side === 'left' ? 'right-0 flex-row-reverse text-right' : 'left-0'
              }`}
            >
              <span className="h-px w-16 bg-acid/70" />
              <span className="-mt-2">
                <span className="eyebrow block">{callout.title}</span>
                <span className="text-xs text-mute">{callout.note}</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute top-24 left-6 md:left-10">
        <p className="eyebrow text-acid">Pro loadout</p>
      </div>

      <div className="pointer-events-none absolute inset-x-6 bottom-8 md:inset-x-10">
        {STAGES.map((item, i) => (
          <div
            key={item.title}
            className={`absolute bottom-0 left-0 transition-all duration-500 ${
              stage === i ? 'opacity-100' : 'translate-y-6 opacity-0'
            }`}
          >
            <h2 className="text-5xl leading-[1.08] md:text-7xl">{item.title}</h2>
            <p className="mt-3 max-w-sm text-mute">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
