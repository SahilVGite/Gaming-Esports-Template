// A game controller modelled from primitives that comes apart layer by layer as you scroll.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { addStudioLight, createDrag, mountStage, smooth } from './stage.js'

function gamepadShape(scale = 1) {
  const s = new THREE.Shape()
  const p = (...values) => values.map((v) => v * scale)
  s.moveTo(...p(-1.2, 0.9))
  s.bezierCurveTo(...p(-0.4, 1.02, 0.4, 1.02, 1.2, 0.9))
  s.bezierCurveTo(...p(2.0, 0.84, 2.35, 0.4, 2.55, -0.4))
  s.bezierCurveTo(...p(2.8, -1.3, 2.62, -1.76, 2.15, -1.72))
  s.bezierCurveTo(...p(1.7, -1.66, 1.45, -0.9, 0.95, -0.62))
  s.bezierCurveTo(...p(0.55, -0.45, -0.55, -0.45, -0.95, -0.62))
  s.bezierCurveTo(...p(-1.45, -0.9, -1.7, -1.66, -2.15, -1.72))
  s.bezierCurveTo(...p(-2.62, -1.76, -2.8, -1.3, -2.55, -0.4))
  s.bezierCurveTo(...p(-2.35, 0.4, -2.0, 0.84, -1.2, 0.9))
  return s
}

function slab(scale, depth, bevel, material) {
  const geometry = new THREE.ExtrudeGeometry(gamepadShape(scale), {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 5,
    curveSegments: 40,
  })
  geometry.translate(0, 0.35 * scale, -depth / 2)
  return new THREE.Mesh(geometry, material)
}

function buildController() {
  const standard = (color, options) => new THREE.MeshStandardMaterial({ color, ...options })
  const shell = standard('#1b1b26', { metalness: 0.65, roughness: 0.34 })
  const plate = standard('#2b2b3a', { metalness: 0.5, roughness: 0.28 })
  const rubber = standard('#101016', { metalness: 0.1, roughness: 0.85 })
  const board = standard('#0b3a2a', { metalness: 0.3, roughness: 0.55 })
  const chrome = standard('#d7dae6', { metalness: 1, roughness: 0.2 })
  const lit = (color, intensity = 0.9) =>
    standard(color, { emissive: color, emissiveIntensity: intensity, metalness: 0.2, roughness: 0.35 })
  const acid = lit('#c6ff3d', 0.7)
  const violet = lit('#7a5cff', 1.2)

  const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    return m
  }
  const disc = (radius, height, material, x, y, z, top = radius) => {
    const m = mesh(new THREE.CylinderGeometry(top, radius, height, 40), material, x, y, z)
    m.rotation.x = Math.PI / 2
    return m
  }
  const box = (w, h, d, material, x, y, z, r = 0.04) =>
    mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, d / 2.1)), material, x, y, z)

  // every layer knows how far it travels when the controller is taken apart
  const layers = {}
  const root = new THREE.Group()
  const layer = (name, travel, ...children) => {
    const group = new THREE.Group()
    group.add(...children)
    group.userData.travel = travel
    layers[name] = group
    root.add(group)
  }

  layer('shell', -2.1, slab(1, 0.34, 0.14, shell), box(1.6, 0.07, 0.1, violet, 0, 1.4, 0))

  layer(
    'power',
    -1.05,
    box(1.5, 0.62, 0.22, standard('#c9531f', { metalness: 0.6, roughness: 0.35 }), 0, 0.42, -0.08, 0.1),
    box(0.9, 0.05, 0.24, chrome, 0, 0.42, -0.08),
    disc(0.3, 0.26, chrome, -1.85, -0.5, -0.08),
    disc(0.3, 0.26, chrome, 1.85, -0.5, -0.08),
  )

  const traces = []
  for (let i = 0; i < 26; i++) {
    const horizontal = i % 2 === 0
    const x = Math.sin(i * 12.9) * 1.45
    const y = 0.45 + Math.sin(i * 7.3) * 0.45
    const length = 0.25 + Math.abs(Math.sin(i * 3.1)) * 0.6
    traces.push(box(horizontal ? length : 0.025, horizontal ? 0.025 : length * 0.6, 0.02, i % 5 ? acid : violet, x, y, 0.14))
  }
  layer(
    'board',
    -0.05,
    slab(0.8, 0.04, 0.02, board).translateZ(0.09),
    box(0.55, 0.55, 0.09, rubber, 0, 0.45, 0.17),
    box(0.22, 0.22, 0.06, chrome, -1.2, 0.2, 0.16),
    box(0.22, 0.22, 0.06, chrome, 1.2, 0.2, 0.16),
    ...traces,
  )

  layer('plate', 1.0, slab(0.95, 0.06, 0.045, plate).translateZ(0.37))

  const dpad = [box(0.74, 0.25, 0.16, rubber, -1.62, 0.5, 0.52), box(0.25, 0.74, 0.16, rubber, -1.62, 0.5, 0.521)]
  const buttons = [
    [0, 0.3, '#c6ff3d'],
    [0.3, 0, '#ff4b2b'],
    [0, -0.3, '#38e1ff'],
    [-0.3, 0, '#7a5cff'],
  ].map(([x, y, color]) => disc(0.15, 0.16, lit(color), 1.62 + x, 0.5 + y, 0.52))
  const touchpad = box(1.4, 0.6, 0.09, rubber, 0, 0.85, 0.5)
  const lightbar = box(1.4, 0.04, 0.1, acid, 0, 0.5, 0.5)
  layer('inputs', 1.95, ...dpad, ...buttons, touchpad, lightbar, disc(0.12, 0.1, chrome, 0, 0.2, 0.5))

  const sticks = [-0.8, 0.8].flatMap((x) => [
    disc(0.24, 0.3, chrome, x, 0.1, 0.55, 0.17),
    disc(0.31, 0.13, rubber, x, 0.1, 0.76),
    mesh(new THREE.TorusGeometry(0.25, 0.022, 12, 48), acid, x, 0.1, 0.83),
  ])
  layer('sticks', 2.65, ...sticks)

  const screws = [
    [-1.5, 1.0],
    [1.5, 1.0],
    [-2.15, -0.9],
    [2.15, -0.9],
  ].map(([x, y]) => disc(0.07, 0.45, chrome, x, y, -0.1))
  layer('screws', -3.0, ...screws)

  return { root, layers }
}

/** `labels` is a ref holding DOM elements tagged with data-anchor="layer,x,y". */
export default function mountController(host, { progress, events, labels }) {
  return mountStage(host, ({ renderer, scene, camera, pointer }) => {
    addStudioLight(renderer, scene, 0.6)
    camera.fov = 38
    camera.position.set(0, 0, 11)

    const { root, layers } = buildController()
    const rig = new THREE.Group()
    rig.add(root)
    scene.add(rig)

    const drag = createDrag(events.current)
    const point = new THREE.Vector3()
    let current = 0
    let size = { width: 1, height: 1 }

    return {
      update(delta, time) {
        drag.update()
        current += (progress.current - current) * Math.min(1, delta * 6)
        const apart = smooth(0.12, 0.45, current) * (1 - smooth(0.8, 0.97, current))
        const turn = smooth(0.0, 0.4, current) - smooth(0.78, 1.0, current)

        for (const group of Object.values(layers)) group.position.z = group.userData.travel * apart * 0.92

        rig.rotation.y = -0.2 - turn * 0.98 + drag.state.y + pointer.x * 0.15
        rig.rotation.x = -0.25 + turn * 0.02 + drag.state.x - pointer.y * 0.1
        rig.rotation.z = Math.sin(time * 0.5) * 0.025 + turn * 0.08
        rig.position.y = Math.sin(time * 0.9) * 0.07

        const fit = Math.min(1, camera.aspect * 1.15)
        rig.scale.setScalar(fit * (1.12 - apart * 0.3))
        scene.updateMatrixWorld()

        for (const label of labels.current) {
          if (!label) continue
          const [name, x, y] = label.dataset.anchor.split(',')
          point.set(Number(x), Number(y), name === 'shell' ? -0.2 : 0.5)
          layers[name].localToWorld(point).project(camera)
          const px = ((point.x + 1) / 2) * size.width
          const py = ((1 - point.y) / 2) * size.height
          label.style.transform = `translate3d(${px}px, ${py}px, 0)`
          label.style.opacity = smooth(0.55, 1, apart)
        }
      },
      resize(width, height) {
        size = { width, height }
      },
      dispose: () => drag.dispose(),
    }
  })
}
