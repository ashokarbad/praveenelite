import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Vector3, Color,
  LatheGeometry, CylinderGeometry, RingGeometry, BoxGeometry, PlaneGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, CanvasTexture,
  PMREMGenerator, NeutralToneMapping, SRGBColorSpace, RepeatWrapping, BackSide, DirectionalLight,
} from 'three'

const FONT = '"Archivo Variable", Arial, sans-serif'
const TAU = Math.PI * 2

// ---- Studio: a pale room with softboxes and dark flags, so the steel has something to reflect.
function studio(renderer) {
  const s = new Scene()
  s.add(new Mesh(new BoxGeometry(20, 12, 20), new MeshBasicMaterial({ color: 0x8e979b, side: BackSide })))
  const panel = (w, h, power, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(power, power, power) }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(12, 5, 9, 2, 5.8, 2)
  panel(3, 9, 7, 9, 1, 6)
  panel(2, 9, 5, -6, 1, 9)
  panel(5, 9, 0.02, 4, -1, 9.5)
  panel(5, 10, 2.6, 9.5, 2, -4)
  panel(3, 9, 0.05, 3, 0, -9.5)
  panel(18, 6, 0.12, 0, -5.8, 0)
  const pm = new PMREMGenerator(renderer)
  const tex = pm.fromScene(s, 0.025).texture
  pm.dispose()
  return tex
}

// The far end of the bar fades out while copy sits beside it, and returns for the full view.
const full = { value: 0 }
function fades(mat) {
  mat.transparent = true
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uFull = full
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vBarX;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvBarX = (modelMatrix * vec4(transformed, 1.0)).x;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBarX;\nuniform float uFull;')
      .replace('#include <opaque_fragment>', 'diffuseColor.a *= mix(smoothstep(0.5, 5.5, vBarX), 1.0, uFull);\n#include <opaque_fragment>')
  }
  return mat
}

// ---- Plate faces: one drawing for colour, the same drawing in grey for relief.
function face({ bg, ink, top, bottom, arc, size }, relief) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  g.fillStyle = relief ? '#000' : bg
  g.fillRect(0, 0, 1024, 1024)
  g.translate(512, 512)
  g.fillStyle = relief ? '#fff' : ink
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fontStretch = 'expanded'
  g.font = `800 ${size}px ${FONT}`
  g.fillText(top, 0, -300)
  g.font = `800 ${bottom.length > 5 ? 92 : 128}px ${FONT}`
  g.fillText(bottom, 0, 312)
  g.font = `700 50px ${FONT}`
  for (const side of [-1, 1]) {
    const step = 0.105
    ;[...arc[side < 0 ? 0 : 1]].forEach((ch, i, all) => {
      g.save()
      g.rotate((side * Math.PI) / 2 + (i - (all.length - 1) / 2) * step)
      g.fillText(ch, 0, -392)
      g.restore()
    })
  }
  const t = new CanvasTexture(c)
  if (!relief) t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

function knurl() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 64, 64)
  g.strokeStyle = '#000'
  g.lineWidth = 9
  for (const d of [1, -1]) for (let o = -64; o <= 128; o += 32) {
    g.beginPath(); g.moveTo(o, d > 0 ? 0 : 64); g.lineTo(o + 64, d > 0 ? 64 : 0); g.stroke()
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(16, 60)
  return t
}

const STEEL = { color: 0xd3d7d9, metalness: 1, roughness: 0.2 }

// Everything is built around Y by the lathe, then laid along X.
function plate(R, T, spec, body) {
  const g = new Group()
  const h = T / 2
  const b = 0.09
  const lip = R * 0.9
  const hub = 0.62
  const d = 0.1
  const pts = [
    [0.27, -h], [hub, -h], [hub, -h + d], [lip - d, -h + d], [lip, -h], [R - b, -h],
    [R - b * 0.3, -h + b * 0.3], [R, -h + b], [R, h - b], [R - b * 0.3, h - b * 0.3], [R - b, h],
    [lip, h], [lip - d, h - d], [hub, h - d], [hub, h], [0.27, h], [0.27, -h],
  ].map(([x, y]) => new Vector2(x, y))
  const shell = new Mesh(new LatheGeometry(pts, 96).toNonIndexed(), body)
  shell.geometry.computeVertexNormals()
  smoothAround(shell.geometry)
  shell.rotation.z = -Math.PI / 2
  g.add(shell)

  const mat = body.clone()
  mat.color.set(0xffffff)
  mat.map = face(spec)
  mat.bumpMap = face(spec, true)
  mat.bumpScale = 5
  const ring = new RingGeometry(hub, lip - d, 96, 1)
  const uv = ring.attributes.uv
  const p = ring.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (2 * R * 0.95) + 0.5, p.getY(i) / (2 * R * 0.95) + 0.5)
  for (const s of [1, -1]) {
    const f = new Mesh(ring, mat)
    f.rotation.y = (s * Math.PI) / 2
    f.position.x = s * (h - d + 0.004)
    g.add(f)
    const ins = new Mesh(new RingGeometry(0.27, hub - 0.05, 64), new MeshStandardMaterial(STEEL))
    ins.rotation.y = (s * Math.PI) / 2
    ins.position.x = s * (h + 0.004)
    g.add(ins)
  }
  return g
}

// Flat shading along the profile, smooth shading around the axis: crisp machined edges.
function smoothAround(geo) {
  const p = geo.attributes.position
  const n = geo.attributes.normal
  for (let i = 0; i < p.count; i += 3) {
    let r = 0, y = 0
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3
    const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3
    const cl = Math.hypot(cx, cz) || 1
    r = (n.getX(i) * cx + n.getZ(i) * cz) / cl
    y = n.getY(i)
    const l = Math.hypot(r, y) || 1
    for (let k = i; k < i + 3; k++) {
      const q = Math.hypot(p.getX(k), p.getZ(k)) || 1
      n.setXYZ(k, ((r / l) * p.getX(k)) / q, y / l, ((r / l) * p.getZ(k)) / q)
    }
  }
}

const rod = (r, len, x, mat) => {
  const m = new Mesh(new CylinderGeometry(r, r, len, 48), mat)
  m.rotation.z = -Math.PI / 2
  m.position.x = x
  return m
}

function build() {
  const steel = fades(new MeshStandardMaterial(STEEL))
  const grip = fades(new MeshStandardMaterial({ ...STEEL, color: 0xb4babd, roughness: 0.34, bumpMap: knurl(), bumpScale: 2 }))
  const bar = new Group()
  bar.add(rod(0.14, 13, 0, steel), rod(0.146, 4.2, -3.4, grip), rod(0.146, 4.2, 3.4, grip))
  const iron = { bg: '#86ab18', ink: '#11150c', top: '90', bottom: 'DAYS', arc: ['PRAVIN ELITE', 'CHALLENGE'], size: 270 }
  const specs = [
    [2.25, 0.5, { bg: '#313a40', ink: '#f1f3f3', top: 'FUEL', bottom: 'NUTRITION', arc: ['PRAVIN ELITE', 'MEAL PLAN'], size: 190 },
      new MeshPhysicalMaterial({ color: 0x313a40, roughness: 0.46, clearcoat: 0.5, clearcoatRoughness: 0.35 })],
    [2.25, 0.62, iron, new MeshPhysicalMaterial({ color: 0x86ab18, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.28 })],
    [1.72, 0.4, { bg: '#d5dadc', ink: '#14181b', top: '45', bottom: 'DAYS', arc: ['PRAVIN ELITE', 'CHALLENGE'], size: 270 },
      new MeshStandardMaterial({ color: 0xd5dadc, metalness: 0.85, roughness: 0.34 })],
  ]
  const xs = [6.95, 7.53, 8.06]
  const right = []
  const far = []
  for (const s of [1, -1]) {
    bar.add(rod(0.42, 0.2, s * 6.58, steel), rod(0.255, 3.1, s * 8.1, steel), rod(0.2, 0.06, s * 9.67, steel))
    specs.forEach(([R, T, spec, mat], i) => {
      let m
      if (s > 0) { m = plate(R, T, spec, mat); right.push(m) }
      else { 
        m = right[i].clone()
        m.rotation.y = Math.PI
        m.traverse((o) => { if (o.isMesh) o.material = fades(o.material.clone()) })
        far.push(m)
      }
      m.position.x = s * xs[i]
      m.userData.x = xs[i]
      bar.add(m)
    })
  }
  return { bar, right, far }
}

// ---- Keyframes. One per step. cam and look are world positions; w and t apply to wide and tall screens.
// Plates are [slide along the bar, lift, turn].
const K = [
  { cam: [16.2, 2.5, 8.6], look: [7.2, 0, 0], w: [0.2, 0.02, 1], t: [0.02, -0.02, 1.15], plates: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bar: 0 },
  { cam: [17.5, 0.9, 5.4], look: [10.3, 0, 0], w: [0.265, -0.03, 1.24], t: [0, 0.225, 1.5], plates: [[0, 0, 0], [0, 0, 0], [2.3, 0, 1]], bar: 0 },
  { cam: [17.2, 0.9, 5.4], look: [9.6, 0, 0], w: [0.25, -0.03, 1.24], t: [0, 0.225, 1.8], plates: [[0, 0, 0], [2.1, 0, 1], [4.2, 9, 1.6]], bar: 0 },
  { cam: [16.4, 0.9, 5.4], look: [9, 0, 0], w: [0.25, -0.03, 1.24], t: [0, 0.225, 1.8], plates: [[2, 0, 1], [4, 9, 1.6], [4.2, 9, 1.6]], bar: 0 },
  { cam: [0, 1.4, 25], look: [0, 0, 0], w: [0, 0.14, 1.25], camT: [15, 3, 17], t: [-0.03, 0.12, 1.6], plates: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bar: 1.2 },
]
const mix = (a, b, t) => a + (b - a) * t
const mixA = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const ease = (t) => t * t * (3 - 2 * t)
const clamp = (v) => Math.min(1, Math.max(0, v))

export async function start(root, lost) {
  const canvas = root.querySelector('canvas')
  await Promise.race([
    Promise.all([document.fonts.load(`800 100px ${FONT}`), document.fonts.load(`700 50px ${FONT}`)]),
    new Promise((r) => setTimeout(r, 2500)),
  ])
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  const scene = new Scene()
  scene.environment = studio(renderer)
  const key = new DirectionalLight(0xffffff, 1.4)
  key.position.set(14, 9, 8)
  scene.add(key)
  const { bar, right, far } = build()
  scene.add(bar)

  const camera = new PerspectiveCamera(30, 1, 0.5, 120)
  const steps = [...root.querySelectorAll('.step')]
  const pins = steps.map((s) => s.querySelector('.pin'))
  let vw = 0, vh = 0, marks = [], gaps = [], p = 0, goal = 0, roll = 0, rollGoal = 0, intro = 0, last = 0, raf = 0, visible = true
  const look = new Vector3()

  function measure() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return pins.forEach((el) => { el.style.opacity = '' })
    if (w !== vw || h !== vh) {
      vw = w; vh = h
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.75 : 2))
      renderer.setSize(w, h, false)
    }
    // On upright screens, size and place the plates to fit the gap the copy leaves.
    gaps = pins.slice(0, 4).map((pin, i) => {
      const y0 = pin.getBoundingClientRect().top
      const top = i ? 76 : pin.querySelector('h1').getBoundingClientRect().bottom - y0 + 8
      const bottom = pin.querySelector('.copy, .hero-foot').getBoundingClientRect().top - y0 - 8
      const size = Math.min(bottom - top, vw * (i ? 0.74 : 0.86))
      return { oy: 0.5 - (top + bottom) / 2 / vh, dist: ((i ? 5.3 : 5.9) * vh) / (2 * Math.tan(Math.PI / 12) * size) }
    })
    marks = steps.map((s) => [s.offsetTop, s.offsetTop + s.offsetHeight - vh])
    read()
  }

  function read() {
    if (!canvas.clientWidth) return
    const y = -root.getBoundingClientRect().top
    goal = 0
    for (let i = 1; i < marks.length; i++) {
      const from = marks[i - 1][1]
      goal += clamp((y - from) / (marks[i][0] - from))
    }
    rollGoal = y / 900
    pins.forEach((el, i) => {
      const d = y < marks[i][0] ? marks[i][0] - y : Math.max(0, y - marks[i][1])
      const lastStep = i === pins.length - 1 && y > marks[i][1]
      el.style.opacity = lastStep ? 1 : clamp(1.15 - (d / vh) * 2.3)
    })
    wake()
  }

  function pose() {
    const i = Math.min(K.length - 2, Math.floor(p))
    const t = ease(p - i)
    const a = K[i], b = K[i + 1]
    const tall = vw / vh < 0.9
    let [ox, oy, zoom] = mixA(tall ? a.t : a.w, tall ? b.t : b.w, t)
    const cam = mixA((tall && a.camT) || a.cam, (tall && b.camT) || b.cam, t)
    look.fromArray(mixA(a.look, b.look, t))
    const aspect = vw / vh
    // Keep the object's width on screen steady as the window narrows.
    let fit = zoom * Math.max(1, 1.5 / aspect)
    if (tall) {
      const at = (n, key) => {
        const len = Math.hypot(...(K[n].camT || K[n].cam).map((v, k) => v - K[n].look[k]))
        if (n < 4) return { fit: gaps[n].dist / len, oy: gaps[n].oy }
        return { fit: K[4].t[2] * Math.max(1, 0.62 / aspect) * 1.375, oy: K[4].t[1] }
      }
      const A = at(i), B = at(i + 1)
      fit = mix(A.fit, B.fit, t)
      oy = mix(A.oy, B.oy, t)
    }
    const enter = 1 - Math.pow(1 - intro, 3)
    camera.position.set(cam[0], cam[1], cam[2]).sub(look).multiplyScalar(fit).add(look)
    camera.lookAt(look)
    camera.aspect = aspect
    camera.setViewOffset(vw, vh, -ox * vw, oy * vh, vw, vh)
    full.value = clamp((p - 3.2) / 0.5)
    for (const m of far) m.visible = full.value > 0
    right.forEach((m, n) => {
      const [sx, sy, turn] = mixA(a.plates[n], b.plates[n], t)
      m.position.x = m.userData.x + sx
      m.position.y = sy
      m.rotation.y = turn > 1 ? (turn - 1) * 1.2 : 0
      m.rotation.x = nearest(-roll, Math.min(1, turn))
    })
    bar.position.y = mix(a.bar, b.bar, t) + (1 - enter) * 0.5
    bar.rotation.x = (1 - enter) * -1.4
    canvas.style.opacity = enter
  }
  // As a plate is presented its lettering settles upright.
  const nearest = (r, k) => mix(r, Math.round(r / TAU) * TAU, k)

  function frame(now) {
    raf = 0
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    const k = 1 - Math.exp(-dt * 9)
    p += (goal - p) * k
    roll += (rollGoal - roll) * k
    intro = Math.min(1, intro + dt / 1.1)
    pose()
    renderer.render(scene, camera)
    const moving = Math.abs(goal - p) > 0.0004 || Math.abs(rollGoal - roll) > 0.0008 || intro < 1
    if (moving && visible) wake()
    else last = 0
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame) }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }).observe(root)
  new ResizeObserver(measure).observe(root)
  addEventListener('resize', measure)
  addEventListener('scroll', read, { passive: true })
  canvas.addEventListener('webglcontextlost', lost)
  measure()
  p = goal
  roll = rollGoal
}
