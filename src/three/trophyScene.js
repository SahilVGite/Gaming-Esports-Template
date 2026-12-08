// Faceted championship trophy with orbiting shards. Drag to spin it.
import * as THREE from 'three'
import { addStudioLight, createDrag, mountStage, smooth } from './stage.js'

const PROFILE = [
  [0, -2.05], [1.05, -2.05], [1.05, -1.72], [0.75, -1.62], [0.7, -1.4], [0.24, -1.22], [0.14, -0.85],
  [0.24, -0.62], [0.13, -0.45], [0.4, -0.24], [0.85, 0.02], [1.15, 0.5], [1.28, 1.1], [1.36, 1.62],
  [1.26, 1.66], [1.15, 1.15], [0.98, 0.58], [0.62, 0.22], [0, 0.12],
].map(([x, y]) => new THREE.Vector2(x, y))

function buildTrophy() {
  const gold = new THREE.MeshStandardMaterial({ color: '#f4cf7a', metalness: 1, roughness: 0.2, flatShading: true })
  const dark = new THREE.MeshStandardMaterial({ color: '#15151f', metalness: 0.7, roughness: 0.3, flatShading: true })
  const glow = new THREE.MeshStandardMaterial({ color: '#c6ff3d', emissive: '#c6ff3d', emissiveIntensity: 0.85 })

  const trophy = new THREE.Group()
  // half a segment of offset puts a flat facet, not an edge, at the front
  trophy.add(new THREE.Mesh(new THREE.LatheGeometry(PROFILE, 8, Math.PI / 8), gold))

  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3(
      [[1.28, 1.4], [1.85, 1.35], [2.0, 0.82], [1.6, 0.3], [0.9, 0.06]].map(
        ([x, y]) => new THREE.Vector3(x * side, y, 0),
      ),
    )
    trophy.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.085, 8), gold))
  }

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.42, 0.5, 8, 1, false, Math.PI / 8), dark)
  base.position.y = -2.3
  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.03, 8, 8), glow)
  trim.rotation.set(Math.PI / 2, 0, Math.PI / 8)
  trim.position.y = -2.18
  trophy.add(base, trim)

  const emblem = new THREE.Shape()
  const points = [[6, 8], [19, 8], [32, 39], [45, 8], [58, 8], [38, 56], [26, 56]]
  points.forEach(([x, y], i) => emblem[i ? 'lineTo' : 'moveTo']((x - 32) / 64, (32 - y) / 64))
  const badge = new THREE.Mesh(new THREE.ExtrudeGeometry(emblem, { depth: 0.1, bevelEnabled: false }), glow)
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.1), glow)
  bar.position.set(0, 0.04, 0.07)
  const crest = new THREE.Group()
  crest.add(badge, bar)
  crest.position.set(0, 0.85, 1.12)
  crest.rotation.x = 0.17
  crest.scale.setScalar(0.8)
  trophy.add(crest)

  return trophy
}

export default function mountTrophy(host, { progress, intro, events }) {
  return mountStage(host, ({ renderer, scene, camera, pointer }) => {
    addStudioLight(renderer, scene, 0.8)
    camera.fov = 38
    camera.position.set(0, 0.3, 10)
    camera.lookAt(0, -0.1, 0)

    const rig = new THREE.Group()
    const trophy = buildTrophy()
    rig.add(trophy)
    scene.add(rig)

    const rings = ['#c6ff3d', '#7a5cff'].map((color, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.55 + i * 0.35, 0.008, 8, 180),
        new THREE.MeshBasicMaterial({ color }),
      )
      ring.rotation.x = Math.PI / 2 + (i ? -0.28 : 0.22)
      rig.add(ring)
      return ring
    })

    const COUNT = 110
    const shards = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.09),
      new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.15, flatShading: true }),
      COUNT,
    )
    const palette = ['#c6ff3d', '#7a5cff', '#f4cf7a', '#ece9df'].map((c) => new THREE.Color(c))
    const orbits = Array.from({ length: COUNT }, (_, i) => {
      shards.setColorAt(i, palette[i % palette.length])
      return {
        angle: Math.random() * Math.PI * 2,
        radius: 2.3 + Math.random() * 3.2,
        height: (Math.random() - 0.5) * 6,
        speed: 0.08 + Math.random() * 0.25,
        size: 0.35 + Math.random() * 1.3,
      }
    })
    rig.add(shards)

    const dummy = new THREE.Object3D()
    const drag = createDrag(events.current)
    let current = 0

    return {
      update(delta, time) {
        drag.update()
        current += (progress.current - current) * Math.min(1, delta * 6)
        const enter = smooth(0, 1, intro.current.value)

        trophy.rotation.y = Math.sin(time * 0.4) * 0.5 + drag.state.y + current * Math.PI * 2 + (1 - enter) * -5
        trophy.rotation.x = drag.state.x - pointer.y * 0.12 + current * 0.35
        rig.rotation.z = -pointer.x * 0.05
        rig.rotation.y = pointer.x * 0.18

        const fit = Math.min(1, camera.aspect / 0.95)
        rig.scale.setScalar(fit * (0.9 + current * 0.15))
        rig.position.y = (1 - enter) * -4 + Math.sin(time * 0.8) * 0.08 + current * 0.8

        orbits.forEach((orbit, i) => {
          const angle = orbit.angle + time * orbit.speed
          const radius = orbit.radius * (1 + current * 0.9) * (0.4 + enter * 0.6)
          dummy.position.set(Math.cos(angle) * radius, orbit.height + Math.sin(time + i) * 0.12, Math.sin(angle) * radius)
          dummy.rotation.set(time * orbit.speed * 3, angle, 0)
          dummy.scale.set(orbit.size, orbit.size * 1.8, orbit.size)
          dummy.updateMatrix()
          shards.setMatrixAt(i, dummy.matrix)
        })
        shards.instanceMatrix.needsUpdate = true
        rings[0].rotation.z = time * 0.3
        rings[1].rotation.z = -time * 0.22
      },
      dispose() {
        drag.dispose()
        shards.dispose()
      },
    }
  })
}
