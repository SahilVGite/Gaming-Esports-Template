// Shared plumbing for the plain three.js scenes.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap } from '../lib/gsap.js'

export const smooth = (from, to, value) => THREE.MathUtils.smoothstep(value, from, to)

export function mountStage(host, build) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return () => {} // no WebGL: the page still works without the 3D layer
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)

  // pointer in normalised device coordinates, tracked on window so overlays don't block it
  const pointer = new THREE.Vector2()
  const onPointer = (event) => {
    const rect = host.getBoundingClientRect()
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    ).clampScalar(-1, 1)
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  const api = build({ renderer, scene, camera, pointer })

  const resize = () => {
    const width = host.clientWidth || 1
    const height = host.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    api.resize?.(width, height)
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  resize()

  // stop rendering while scrolled out of view
  let visible = true
  const viewObserver = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
  viewObserver.observe(host)

  let elapsed = 0
  const tick = (_, deltaMs) => {
    if (!visible) return
    const delta = Math.min(deltaMs / 1000, 0.05)
    elapsed += delta
    api.update(delta, elapsed)
    if (api.render) api.render()
    else renderer.render(scene, camera)
  }
  gsap.ticker.add(tick)

  return () => {
    gsap.ticker.remove(tick)
    resizeObserver.disconnect()
    viewObserver.disconnect()
    window.removeEventListener('pointermove', onPointer)
    api.dispose?.()
    scene.traverse((object) => {
      object.geometry?.dispose()
      for (const material of [].concat(object.material ?? [])) material.dispose()
    })
    scene.environment?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
}

/** Soft studio reflections without downloading an HDR file. */
export function addStudioLight(renderer, scene, intensity = 0.55) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  scene.environmentIntensity = intensity
  pmrem.dispose()

  const key = new THREE.DirectionalLight('#c6ff3d', 2.2)
  key.position.set(-5, 3, 4)
  const fill = new THREE.DirectionalLight('#7a5cff', 3.2)
  fill.position.set(5, -1, 3)
  const rim = new THREE.DirectionalLight('#ffffff', 1.6)
  rim.position.set(0, 4, -5)
  scene.add(key, fill, rim)
}

/** Drag-to-spin with inertia. Vertical swipes still scroll the page on touch screens. */
export function createDrag(target, { onClick } = {}) {
  const state = { x: 0, y: 0 }
  let velocity = 0
  let dragging = false
  let last = null
  let travelled = 0
  target.style.touchAction = 'pan-y'

  const down = (event) => {
    if (event.button !== 0 || event.target.closest('a, button, input, select')) return
    dragging = true
    travelled = 0
    last = { x: event.clientX, y: event.clientY }
  }
  const move = (event) => {
    if (!dragging) return
    const dx = event.clientX - last.x
    const dy = event.clientY - last.y
    last = { x: event.clientX, y: event.clientY }
    travelled += Math.abs(dx) + Math.abs(dy)
    velocity = dx * 0.006
    state.y += velocity
    state.x = THREE.MathUtils.clamp(state.x + dy * 0.004, -0.7, 0.7)
  }
  const up = (event) => {
    if (dragging && travelled < 6) onClick?.(event)
    dragging = false
  }
  const cancel = () => (dragging = false)

  target.addEventListener('pointerdown', down)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', cancel)

  return {
    state,
    update() {
      if (dragging) return
      state.y += velocity
      velocity *= 0.93
      state.x *= 0.95
    },
    dispose() {
      target.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
    },
  }
}
