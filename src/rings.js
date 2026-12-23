// Five glass rings around a steel core. Loose at first; each one swings into line and lights up as an answer
// is completed, until together they form a single weight plate.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Color, BoxGeometry, PlaneGeometry,
  LatheGeometry, TorusGeometry, SphereGeometry, MeshBasicMaterial, MeshStandardMaterial, MeshPhysicalMaterial,
  PMREMGenerator, NeutralToneMapping, BackSide, DoubleSide, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture,
} from 'three'

const LIME = new Color(0xb5dd2c)

// Near-black room with a few strip lights: thin, sharp highlights on the glass.
function studio(renderer) {
  const s = new Scene()
  s.add(new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: 0x0c1114, side: BackSide })))
  const strip = (w, h, color, power, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  strip(9, 1.2, 0xffffff, 14, 1, 8, 4)
  strip(1.1, 9, 0xeaf4ff, 9, -8, 1, 4)
  strip(1.4, 8, 0xb5dd2c, 10, 8, -1, 2)
  strip(6, 0.8, 0xffffff, 5, 0, -8, 3)
  strip(16, 7, 0xaebcc2, 0.8, 0, 7, 7)
  const pm = new PMREMGenerator(renderer)
  const t = pm.fromScene(s, 0.02).texture
  pm.dispose()
  return t
}

function glow() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(255,255,255,.9)')
  r.addColorStop(0.25, 'rgba(255,255,255,.3)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 256, 256)
  return new CanvasTexture(c)
}

// Rounded-rectangle cross-section turned around the axis, then faced towards the viewer.
function ring(inner, outer, depth) {
  const r = Math.min(depth, outer - inner) * 0.32
  const pts = []
  const corner = (x, y, a) => { for (let i = 0; i <= 6; i++) { const t = a + (i / 6) * (Math.PI / 2); pts.push(new Vector2(x + Math.cos(t) * r, y + Math.sin(t) * r)) } }
  const h = depth / 2
  corner(outer - r, h - r, 0)
  corner(inner + r, h - r, Math.PI / 2)
  corner(inner + r, -h + r, Math.PI)
  corner(outer - r, -h + r, Math.PI * 1.5)
  pts.push(pts[0].clone())
  return new LatheGeometry(pts, 128).rotateX(Math.PI / 2)
}

// Where each ring drifts before its answer is given: tilt x, tilt y, speed.
const LOOSE = [[1.15, 0.5, 0.31], [-0.85, 0.95, -0.24], [0.55, -1.05, 0.2], [-1.2, -0.45, -0.16], [0.75, 0.8, 0.12]]

export function start(box, section, moves) {
  const canvas = box.querySelector('canvas')
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  const scene = new Scene()
  scene.environment = studio(renderer)
  const camera = new PerspectiveCamera(30, 1, 0.1, 50)
  camera.position.z = 14.5

  const all = new Group()
  scene.add(all)
  const halo = new Sprite(new SpriteMaterial({ map: glow(), color: LIME, blending: AdditiveBlending, transparent: true, opacity: 0, depthWrite: false }))
  halo.scale.setScalar(9.5)
  halo.position.z = -1.5
  all.add(halo)

  const core = new Mesh(new SphereGeometry(0.42, 64, 48), new MeshStandardMaterial({ color: 0xd9dee0, metalness: 1, roughness: 0.3, emissive: LIME, emissiveIntensity: 0 }))
  all.add(core)

  const parts = LOOSE.map(([tx, ty, speed], i) => {
    const inner = 0.66 + i * 0.44
    const outer = inner + 0.34
    const depth = 0.34 + i * 0.05
    const g = new Group()
    const glass = new MeshPhysicalMaterial({
      color: 0x6b7476, roughness: 0.09, metalness: 0.1, transparent: true, opacity: 0.4, side: DoubleSide,
      depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.8, emissive: LIME, emissiveIntensity: 0,
    })
    g.add(new Mesh(ring(inner, outer, depth), glass))
    const line = new MeshBasicMaterial({ toneMapped: false })
    const back = new MeshBasicMaterial({ toneMapped: false })
    const at = (inner + outer) / 2
    for (const s of [1, -1]) {
      const m = new Mesh(new TorusGeometry(at, 0.016, 10, 160), s > 0 ? line : back)
      m.position.z = s * (depth / 2 + 0.004)
      g.add(m)
    }
    all.add(g)
    return { g, glass, line, back, tx, ty, speed, on: 0, goal: 0 }
  })

  let end = 0, endGoal = 0
  const ptr = { x: 0, y: 0, gx: 0, gy: 0 }
  const dim = new Color(0x59656b)
  const bright = new Color(0xd8ff4a)

  // k is a 0-1 step towards each goal; t is seconds.
  const pose = (t, k) => {
    end += (endGoal - end) * k
    ptr.x += (ptr.gx - ptr.x) * k * 0.7
    ptr.y += (ptr.gy - ptr.y) * k * 0.7
    let sum = 0
    for (const p of parts) {
      p.on += (Math.max(p.goal, endGoal) - p.on) * k
      sum += p.on
      const away = 1 - p.on
      p.g.rotation.set(away * (p.tx + Math.sin(t * p.speed * 2.1) * 0.5), away * (p.ty + Math.sin(t * p.speed * 1.7 + 1) * 0.6), 0)
      p.line.color.copy(dim).lerp(bright, p.on)
      p.back.color.copy(p.line.color).multiplyScalar(0.4)
      p.glass.emissiveIntensity = p.on * 0.05 + end * 0.05
    }
    core.material.emissiveIntensity = (sum / parts.length) * 0.25 + end * 0.6
    all.rotation.set(-0.34 + ptr.y * 0.22 + Math.sin(t * 0.4) * 0.05, -0.5 + ptr.x * 0.34 + Math.sin(t * 0.3) * 0.08 + end * 0.42, 0)
    all.scale.setScalar(1 + end * 0.05)
    halo.material.opacity = 0.05 + (sum / parts.length) * 0.16 + end * (0.16 + Math.sin(t * 2.2) * 0.04)
  }
  const size = () => {
    const { clientWidth: w, clientHeight: h } = box
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.6))
    renderer.setSize(w, h, false)
    if (!raf) still()
  }

  let raf = 0, last = 0, clock = 0
  const still = () => { pose(clock, 1); renderer.render(scene, camera) }
  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    clock += dt
    pose(clock, 1 - Math.exp(-dt * 3.4))
    renderer.render(scene, camera)
  }
  const run = (on) => {
    if (on && !raf) { last = 0; raf = requestAnimationFrame(tick) }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0 }
  }
  new ResizeObserver(size).observe(box)
  size()
  if (moves) {
    new IntersectionObserver(([e]) => run(e.isIntersecting)).observe(box)
    section.addEventListener('pointermove', (e) => {
      ptr.gx = (e.clientX / innerWidth) * 2 - 1
      ptr.gy = (e.clientY / innerHeight) * 2 - 1
    }, { passive: true })
  }
  const redraw = () => { if (!raf) still() }
  return {
    set: (done) => { done.forEach((d, i) => { parts[i].goal = +d }); redraw() },
    finish: (on) => { endGoal = +on; redraw() },
  }
}
