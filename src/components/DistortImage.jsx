// Picture that ripples and splits into RGB around the cursor (a tiny WebGL shader).
// The plain <img> stays underneath, so it still works without WebGL or on touch screens.
import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap.js'
import { finePointer, reducedMotion } from '../lib/utils.js'

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main(){ uv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }`

const FRAGMENT = `
precision mediump float;
uniform sampler2D image;
uniform vec2 mouse, cover;
uniform float strength, time;
varying vec2 uv;
void main(){
  vec2 st = (uv - 0.5) * cover * (1.0 - strength * 0.06) + 0.5;
  vec2 d = uv - mouse;
  float dist = length(d);
  float ripple = sin(dist * 34.0 - time * 7.0) * smoothstep(0.5, 0.0, dist) * strength;
  vec2 offset = normalize(d + 0.0001) * ripple * 0.032;
  vec2 split = vec2(strength * 0.022 * smoothstep(0.65, 0.0, dist), 0.0);
  float r = texture2D(image, st + offset + split).r;
  float g = texture2D(image, st + offset).g;
  float b = texture2D(image, st + offset - split).b;
  gl_FragColor = vec4(vec3(r, g, b) + ripple * 0.07, 1.0);
}`

export default function DistortImage({ src, alt, className = '' }) {
  const root = useRef(null)

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return
    const host = root.current
    const canvas = document.createElement('canvas')
    canvas.className = 'absolute inset-0 h-full w-full opacity-0'
    const gl = canvas.getContext('webgl')
    if (!gl) return

    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name) => gl.getUniformLocation(program, name)
    const uMouse = uniform('mouse')
    const uCover = uniform('cover')
    const uStrength = uniform('strength')
    const uTime = uniform('time')

    const state = { strength: 0, x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 }
    let ready = false
    const image = new Image()
    image.src = src
    image.onload = () => {
      if (gl.isContextLost()) return
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      host.appendChild(canvas)
      ready = true
    }

    const draw = (time) => {
      state.x += (state.targetX - state.x) * 0.1
      state.y += (state.targetY - state.y) * 0.1
      gl.uniform2f(uMouse, state.x, state.y)
      gl.uniform1f(uStrength, state.strength)
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const move = (event) => {
      const rect = host.getBoundingClientRect()
      state.targetX = (event.clientX - rect.left) / rect.width
      state.targetY = 1 - (event.clientY - rect.top) / rect.height
    }
    const enter = (event) => {
      if (!ready) return
      const ratio = Math.min(window.devicePixelRatio, 1.5)
      canvas.width = host.clientWidth * ratio
      canvas.height = host.clientHeight * ratio
      gl.viewport(0, 0, canvas.width, canvas.height)
      const box = canvas.width / canvas.height
      const picture = image.width / image.height
      gl.uniform2f(uCover, Math.min(1, box / picture), Math.min(1, picture / box))
      move(event)
      state.x = state.targetX
      state.y = state.targetY
      canvas.style.opacity = 1
      gsap.ticker.add(draw)
      gsap.to(state, { strength: 1, duration: 0.6, ease: 'power2.out', overwrite: true })
    }
    const leave = () => {
      gsap.to(state, {
        strength: 0,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: true,
        onComplete: () => {
          gsap.ticker.remove(draw)
          canvas.style.opacity = 0
        },
      })
    }

    host.addEventListener('pointerenter', enter)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      image.onload = null
      host.removeEventListener('pointerenter', enter)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(state)
      gsap.ticker.remove(draw)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [src])

  return (
    <div ref={root} className={`relative overflow-hidden ${className}`}>
      <img src={src} alt={alt} className="h-full w-full object-cover" />
    </div>
  )
}
