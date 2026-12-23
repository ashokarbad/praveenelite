// One place to change the number that every WhatsApp button and the form use.
const WHATSAPP = '919175200391'
const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`

// Counts WhatsApp taps by page. Does nothing unless content.js has a GoatCounter code.
const track = (what) =>
  window.goatcounter?.count?.({ path: `whatsapp ${location.pathname} ${what}`, title: `WhatsApp: ${what}`, event: true })

for (const a of document.querySelectorAll('[data-wa]')) {
  const topic = a.dataset.wa
  a.href = wa(topic ? `Hi Pravin, I'd like to know more about ${topic}.` : `Hi Pravin, I'd like to book a consultation.`)
  a.target = '_blank'
  a.rel = 'noopener'
  a.addEventListener('click', () => track(topic || 'booking'))
}

for (const a of document.querySelectorAll('.bar nav a, .sheet a'))
  if (!a.hash && a.pathname === location.pathname) a.setAttribute('aria-current', 'page')

const menu = document.querySelector('.menu')
const sheet = document.getElementById('sheet')
const setMenu = (open) => {
  menu.setAttribute('aria-expanded', open)
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  sheet.hidden = !open
}
menu.addEventListener('click', () => setMenu(sheet.hidden))
sheet.addEventListener('click', (e) => e.target.closest('a') && setMenu(false))
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menu.focus() }
})

// The round WhatsApp button on phones appears once the plans have passed (each has its own button) and hides at the form.
const dock = document.querySelector('.wa-dock')
const contact = document.getElementById('contact')
let formSeen = false
const plans = document.getElementById('load')
const dockFrom = () => (plans ? plans.offsetHeight - innerHeight * 0.4 : innerHeight * 0.8)
const setDock = () => dock.classList.toggle('on', scrollY > dockFrom() && !formSeen)
addEventListener('scroll', setDock, { passive: true })
if (contact) new IntersectionObserver(([e]) => { formSeen = e.isIntersecting; setDock() }).observe(contact)
setDock()

const form = document.getElementById('form')
form?.addEventListener('submit', (e) => {
  e.preventDefault()
  let bad
  for (const f of [form.elements.name, form.elements.msg]) {
    const empty = !f.value.trim()
    f.setAttribute('aria-invalid', empty)
    document.getElementById(`${f.id}-e`).hidden = !empty
    if (empty) bad ??= f
  }
  if (bad) return bad.focus()
  const v = (n) => form.elements[n].value.trim()
  track('contact form')
  open(wa(`Hi Pravin, I'm ${v('name')}.\nWhere: ${v('where')}\nGoal: ${v('msg')}`), '_blank', 'noopener')
})

const root = document.documentElement

if (root.classList.contains('mo')) {
  for (const q of document.querySelectorAll('[data-words]')) {
    const words = q.textContent.trim().split(/\s+/)
    q.style.setProperty('--n', words.length)
    q.innerHTML = words.map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')
  }
  scrub()
}

// Gives each [data-scrub] element a --p from 0 to 1 as it scrolls. The CSS decides what moves.
function scrub() {
  const RANGE = {
    pin: (r, vh) => -r.top / (r.height - vh),
    enter: (r, vh) => (vh * 0.95 - r.top) / (vh * 0.62),
    early: (r, vh) => (vh * 0.9 - r.top) / (vh * 0.42),
    leave: (r, vh) => -r.top / r.height + 0.5,
  }
  const items = [...document.querySelectorAll('[data-scrub]')].map((el) => ({
    el, range: RANGE[el.dataset.scrub], p: -1,
    counts: [...el.querySelectorAll('[data-count]')],
  }))
  for (const { counts } of items) for (const c of counts) c.style.minWidth = `${c.offsetWidth}px`
  let raf = 0, last = 0
  const tick = (now) => {
    raf = 0
    const k = 1 - Math.exp(-Math.min(0.05, (now - (last || now - 16)) / 1000) * 11)
    last = now
    const vh = innerHeight
    const goals = items.map((it) => {
      const r = it.el.getBoundingClientRect()
      return Math.min(1, Math.max(0, it.range(r, vh)))
    })
    let moving = false
    items.forEach((it, i) => {
      const gap = goals[i] - it.p
      if (!gap) return
      it.p = it.p < 0 || Math.abs(gap) < 0.0008 ? goals[i] : it.p + gap * k
      if (it.p !== goals[i]) moving = true
      it.el.style.setProperty('--p', it.p.toFixed(4))
      for (const c of it.counts)
        c.textContent = c.dataset.before + Math.round(c.dataset.count * (1 - (1 - it.p) ** 2))
    })
    if (moving) wake()
    else last = 0
  }
  const wake = () => { raf ||= requestAnimationFrame(tick) }
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  addEventListener('load', wake)
  wake()
}

const formats = [...document.querySelectorAll('.formats a')]
for (const f of formats)
  for (const ev of ['pointerenter', 'focus'])
    f.addEventListener(ev, () => formats.forEach((x) => x.classList.toggle('on', x === f)))

if (plans && root.dataset.motion) {
  // Short windows, such as a phone on its side, get the still version because the copy needs the height.
  const roomy = matchMedia('(min-height: 520px)')
  let started = false
  let failed = false
  const fail = (err) => { if (err) console.error(err); failed = true; root.classList.remove('d3') }
  const sync = () => {
    root.classList.toggle('d3', roomy.matches && !failed)
    if (!roomy.matches || started) return
    started = true
    import('./barbell.js').then((m) => m.start(plans, () => fail())).catch(fail)
  }
  roomy.addEventListener('change', sync)
  if (document.readyState === 'complete') sync()
  else addEventListener('load', sync, { once: true })
}

// Instagram rail: covers turn towards the middle as they pass it, and a mouse can drag the row.
for (const rail of document.querySelectorAll('.rail')) {
  const cards = [...rail.children]
  if (root.classList.contains('mo')) {
    let raf = 0
    const turn = () => {
      raf = 0
      const mid = rail.scrollLeft + rail.clientWidth / 2
      const at = cards.map((c) => (c.offsetLeft + c.offsetWidth / 2 - mid) / (rail.clientWidth / 2))
      cards.forEach((c, i) => c.style.setProperty('--t', Math.max(-1.4, Math.min(1.4, at[i])).toFixed(3)))
    }
    const queue = () => { raf ||= requestAnimationFrame(turn) }
    rail.addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    turn()
  }
  let from = null, moved = false
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button === 0) { from = [e.clientX, rail.scrollLeft]; moved = false }
  })
  addEventListener('pointermove', (e) => {
    if (!from) return
    const d = e.clientX - from[0]
    if (Math.abs(d) > 5) { moved = true; rail.classList.add('drag') }
    if (moved) rail.scrollLeft = from[1] - d
  })
  addEventListener('pointerup', () => { from = null; rail.classList.remove('drag') })
  rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false } }, true)
  rail.addEventListener('dragstart', (e) => e.preventDefault())
}
