// Home hero: a particle field that morphs core -> emblem -> arena as you scroll.
// Move the mouse to push particles, click for a shockwave, drag to rotate.
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { createDrag, mountStage, smooth } from './stage.js'

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy; i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  vec3 ns=0.142857142857*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw); vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0)); vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=1.79284291400159-0.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const particleVertex = /* glsl */ `
uniform float uTime, uMorph, uIntro, uSize, uPixelRatio, uShock, uMouseStrength;
uniform vec3 uMouse;
attribute vec3 aEmblem;
attribute vec3 aArena;
attribute float aSeed;
varying float vSeed, vGlow, vMorph;

vec3 drift(vec3 p, float t){
  return vec3(sin(p.y*1.7+t)+cos(p.z*1.3-t*0.7), sin(p.z*1.5+t*0.8)+cos(p.x*1.9+t), sin(p.x*1.4-t)+cos(p.y*1.6+t*0.5));
}
vec3 spin(vec3 p, float a){ return vec3(p.x*cos(a)+p.z*sin(a), p.y, p.z*cos(a)-p.x*sin(a)); }

void main(){
  float delay = aSeed * 0.4;
  float t1 = smoothstep(delay, delay + 0.6, clamp(uMorph, 0.0, 1.0));
  float t2 = smoothstep(delay, delay + 0.6, clamp(uMorph - 1.0, 0.0, 1.0));
  vec3 pos = mix(spin(position, uTime * 0.12), aEmblem, t1);
  pos = mix(pos, spin(aArena, sin(uTime * 0.18) * 0.45), t2);
  float transit = sin(t1 * 3.14159) + sin(t2 * 3.14159);
  pos += drift(position + aSeed * 6.0, uTime * 0.6) * transit * 0.5;
  pos += drift(pos * 0.8 + aSeed * 10.0, uTime * 0.9) * 0.022;
  pos *= mix(0.02, 1.0, smoothstep(aSeed * 0.5, aSeed * 0.5 + 0.5, uIntro));

  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec3 away = world.xyz - uMouse;
  float force = smoothstep(1.2, 0.0, length(away.xy)) * uMouseStrength;
  world.xyz += normalize(vec3(away.xy, 0.5)) * force * 0.55;
  float ring = exp(-pow((length(world.xyz) - uShock * 7.0) * 1.8, 2.0)) * exp(-uShock * 1.4);
  world.xyz += normalize(world.xyz + 0.001) * ring * 1.1;

  vec4 view = viewMatrix * world;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uSize * uPixelRatio * (0.4 + aSeed) * (1.0 + force * 1.2 + ring * 2.5 + t2 * 0.7) / -view.z;
  vSeed = aSeed;
  vGlow = force * 0.5 + ring;
  vMorph = uMorph;
}`

const particleFragment = /* glsl */ `
uniform vec3 uCore1, uCore2, uEmblem1, uEmblem2, uArena1, uArena2;
varying float vSeed, vGlow, vMorph;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float accent = step(0.72, fract(vSeed * 7.31));
  vec3 color = mix(mix(uCore1, uCore2, accent), mix(uEmblem1, uEmblem2, accent), clamp(vMorph, 0.0, 1.0));
  color = mix(color, mix(uArena1, uArena2, accent), clamp(vMorph - 1.0, 0.0, 1.0));
  color += vGlow * 0.6;
  gl_FragColor = vec4(color, smoothstep(0.5, 0.05, d) * 0.85);
}`

const coreVertex = /* glsl */ `
${NOISE}
uniform float uTime, uAgitation;
varying float vNoise;
varying vec3 vView;
void main(){
  float n = snoise(normal * 1.7 + uTime * 0.28);
  float fine = snoise(normal * 4.2 - uTime * 0.5);
  vec3 pos = position + normal * (n * (0.16 + uAgitation * 0.22) + fine * (0.03 + uAgitation * 0.08));
  vec4 view = modelViewMatrix * vec4(pos, 1.0);
  vNoise = n;
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}`

const coreFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uColorA, uColorB;
varying float vNoise;
varying vec3 vView;
void main(){
  vec3 normal = normalize(cross(dFdx(vView), dFdy(vView)));
  float fresnel = pow(1.0 - abs(dot(normal, normalize(-vView))), 2.2);
  vec3 tint = mix(uColorA, uColorB, smoothstep(-0.35, 0.55, vNoise));
  float bands = smoothstep(0.93, 1.0, sin(vNoise * 24.0 + uTime * 1.8));
  gl_FragColor = vec4(vec3(0.004, 0.003, 0.012) + tint * (fresnel * 1.1 + bands * 0.55), 1.0);
}`

/** Random points inside the VOIDLINE emblem, drawn on a hidden canvas. */
function sampleEmblem() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.scale(4, 4)
  context.fill(new Path2D('M6 8h13l13 31L45 8h13L38 56H26z'))
  context.fillRect(1, 27, 62, 5)
  const { data } = context.getImageData(0, 0, 256, 256)
  const filled = []
  for (let i = 0; i < 256 * 256; i++) if (data[i * 4 + 3] > 128) filled.push([i % 256, Math.floor(i / 256)])
  return filled
}

function buildParticles(count) {
  const core = new Float32Array(count * 3)
  const emblem = new Float32Array(count * 3)
  const arena = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const filled = sampleEmblem()
  const random = Math.random
  const TAU = Math.PI * 2

  for (let i = 0; i < count; i++) {
    seeds[i] = random()

    // shape 1: shell around the core plus a tilted ring
    if (random() < 0.6) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(1.9 + Math.pow(random(), 4) * 1.6)
      core.set([v.x, v.y, v.z], i * 3)
    } else {
      const angle = random() * TAU
      const radius = 2.7 + (random() - 0.5) * (random() - 0.5) * 2.6
      const x = Math.cos(angle) * radius
      core.set([x, (random() - 0.5) * 0.08 + x * 0.28, Math.sin(angle) * radius], i * 3)
    }

    // shape 2: the emblem, with a sparse halo of strays
    if (random() < 0.92) {
      const [px, py] = filled[Math.floor(random() * filled.length)]
      emblem.set(
        [((px + random()) / 256 - 0.5) * 4.9, -((py + random()) / 256 - 0.5) * 4.9, (random() - 0.5) * 0.35],
        i * 3,
      )
    } else {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(3.2 + random() * 2.5)
      emblem.set([v.x, v.y, v.z - 1.5], i * 3)
    }

    // shape 3: a stadium bowl with a pitch and light beams
    const kind = random()
    if (kind < 0.72) {
      const tier = Math.floor(random() * 7)
      const angle = random() * TAU
      const radius = 1.9 + tier * 0.36 + random() * 0.08
      arena.set(
        [Math.cos(angle) * radius * 1.2, -1.4 + tier * 0.23 + random() * 0.05, Math.sin(angle) * radius * 0.82],
        i * 3,
      )
    } else if (kind < 0.9) {
      const alongX = random() < 0.5
      const x = alongX ? (random() - 0.5) * 3.2 : (Math.floor(random() * 11) / 10 - 0.5) * 3.2
      const z = alongX ? (Math.floor(random() * 7) / 6 - 0.5) * 1.9 : (random() - 0.5) * 1.9
      arena.set([x, -1.45, z], i * 3)
    } else {
      const angle = (Math.floor(random() * 8) / 8) * TAU + TAU / 16
      const rise = Math.pow(random(), 1.6)
      arena.set(
        [Math.cos(angle) * (4.9 - rise * 0.8), 0.1 + rise * 3, Math.sin(angle) * (3.4 - rise * 0.5)],
        i * 3,
      )
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(core, 3))
  geometry.setAttribute('aEmblem', new THREE.BufferAttribute(emblem, 3))
  geometry.setAttribute('aArena', new THREE.BufferAttribute(arena, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  return geometry
}

export default function mountHero(host, { progress, intro, events }) {
  return mountStage(host, ({ renderer, scene, camera, pointer }) => {
    scene.background = new THREE.Color('#07070a')
    const color = (hex) => ({ value: new THREE.Color(hex) })

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntro: { value: 0 },
      uSize: { value: window.innerWidth < 768 ? 24 : 20 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uShock: { value: 10 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uMouseStrength: { value: 0 },
      uCore1: color('#6a4cff'),
      uCore2: color('#38e1ff'),
      uEmblem1: color('#9fd12a'),
      uEmblem2: color('#ece9df'),
      uArena1: color('#9a80ff'),
      uArena2: color('#ff5a2e'),
    }

    const world = new THREE.Group()
    scene.add(world)

    const particles = new THREE.Points(
      buildParticles(window.innerWidth < 768 ? 8000 : 18000),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    particles.frustumCulled = false
    world.add(particles)

    // centre piece shown in the first chapter
    const coreUniforms = {
      uTime: uniforms.uTime,
      uAgitation: { value: 0 },
      uColorA: color('#5a38ff'),
      uColorB: color('#c6ff3d'),
    }
    const heart = new THREE.Group()
    const blob = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.12, 48),
      new THREE.ShaderMaterial({ uniforms: coreUniforms, vertexShader: coreVertex, fragmentShader: coreFragment }),
    )
    const lineMaterial = new THREE.LineBasicMaterial({ color: '#c6ff3d', transparent: true, opacity: 0.35 })
    const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.6, 1)), lineMaterial)
    const ringMaterial = new THREE.MeshBasicMaterial({ color: '#7a5cff', transparent: true, opacity: 0.8 })
    const rings = [0, 1].map((i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05 + i * 0.22, 0.006, 8, 160), ringMaterial)
      ring.rotation.set(1.2 + i * 0.7, i * 0.9, 0)
      return ring
    })
    heart.add(blob, shell, ...rings)
    world.add(heart)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.55, 0.18)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())

    const raycaster = new THREE.Raycaster()
    const plane = new THREE.Plane()
    const hit = new THREE.Vector3()
    const look = new THREE.Vector3()
    const forward = new THREE.Vector3()
    let current = 0
    let moved = false
    const firstMove = () => (moved = true)
    window.addEventListener('pointermove', firstMove, { once: true })

    const drag = createDrag(events.current, { onClick: () => (uniforms.uShock.value = 0) })

    return {
      update(delta, time) {
        drag.update()
        current += (progress.current - current) * Math.min(1, delta * 7)
        // hold each shape for a while, then morph
        const morph = smooth(0.12, 0.42, current) + smooth(0.56, 0.86, current)
        const toEmblem = Math.min(morph, 1)
        const toArena = Math.max(morph - 1, 0)

        uniforms.uTime.value = time
        uniforms.uMorph.value = morph
        uniforms.uIntro.value = intro.current.value
        uniforms.uShock.value += delta

        // keep the artwork to the right of the headline on wide screens, above it on tall ones
        const wide = camera.aspect > 1.1
        const offsetX = wide ? 1.5 * (1 - toArena) : 0
        const offsetY = wide ? toArena * 0.1 : 0.9
        world.position.set(offsetX, offsetY, 0)
        world.rotation.y = drag.state.y + pointer.x * 0.22
        world.rotation.x = drag.state.x - pointer.y * 0.14

        const pullBack = Math.max(1, 1.25 / camera.aspect)
        camera.position.set(0, THREE.MathUtils.lerp(0, 3.9, toArena), THREE.MathUtils.lerp(7.2, 8.4, toArena) * pullBack)
        look.set(0, THREE.MathUtils.lerp(0, -0.5, toArena), 0)
        camera.lookAt(look)
        camera.updateMatrixWorld()

        // project the pointer onto a plane facing the camera, through the origin
        camera.getWorldDirection(forward)
        plane.setFromNormalAndCoplanarPoint(forward, world.position)
        raycaster.setFromCamera(pointer, camera)
        if (moved && raycaster.ray.intersectPlane(plane, hit)) uniforms.uMouse.value.lerp(hit, 0.25)
        uniforms.uMouseStrength.value = moved ? 1 : 0

        const presence = Math.max(0, 1 - toEmblem * 1.6)
        heart.visible = presence > 0.01
        heart.scale.setScalar(Math.max(0.001, presence * smooth(0.2, 1, intro.current.value)))
        const near = Math.max(0, 1 - uniforms.uMouse.value.distanceTo(world.position) / 2.6)
        coreUniforms.uAgitation.value += (near + Math.exp(-uniforms.uShock.value * 2) - coreUniforms.uAgitation.value) * 0.08
        blob.rotation.y += delta * 0.18
        shell.rotation.x += delta * 0.12
        shell.rotation.y -= delta * 0.2
        shell.scale.setScalar(1 + toEmblem * 1.4)
        rings.forEach((ring, i) => (ring.rotation.z += delta * (i ? -0.3 : 0.22)))
        lineMaterial.opacity = 0.35 * presence
        bloom.strength = 0.7 - toEmblem * 0.2 + toArena * 0.35
      },
      render: () => composer.render(),
      resize(width, height) {
        composer.setSize(width, height)
      },
      dispose() {
        drag.dispose()
        window.removeEventListener('pointermove', firstMove)
        bloom.dispose()
        composer.dispose()
      },
    }
  })
}
