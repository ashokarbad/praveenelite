const cx = document.querySelector('.cx')
const form = cx.querySelector('form')
const done = cx.querySelector('.cx-done')
const scene = cx.querySelector('.cx-scene')
const el = form.elements
const moves = document.documentElement.classList.contains('mo')

new IntersectionObserver(([e], io) => {
  if (e.isIntersecting) { cx.classList.add('in'); io.disconnect() }
}, { threshold: 0.12 }).observe(cx)

// Light that follows the pointer: over the background, the panel's edge and the button.
const lit = (node, x, y) => node.addEventListener('pointermove', (e) => {
  const r = node.getBoundingClientRect()
  node.style.setProperty(x, `${e.clientX - r.left}px`)
  node.style.setProperty(y, `${e.clientY - r.top}px`)
}, { passive: true })
lit(cx, '--x', '--y')
lit(cx.querySelector('.cx-panel'), '--px', '--py')
for (const b of cx.querySelectorAll('.cx-go')) lit(b, '--bx', '--by')

const value = (n) => el[n].value.trim()
const checks = {
  name: () => !!value('name'),
  email: () => !!value('email') && el.email.validity.valid,
  phone: () => value('phone').replace(/\D/g, '').length >= 10,
  subject: () => !!value('subject'),
  message: () => !!value('message'),
}
const needed = ['name', 'message']

// Each finished answer turns one ring of the 3D piece into line.
let rings
const progress = () => rings?.set(Object.values(checks).map((ok) => ok()))
const error = (n, bad) => {
  el[n].setAttribute('aria-invalid', bad)
  document.getElementById(`${el[n].id}-e`).hidden = !bad
}
const wrong = (n) => (needed.includes(n) || value(n) ? !checks[n]() : false)
form.addEventListener('input', (e) => {
  progress()
  if (e.target.getAttribute('aria-invalid') === 'true') error(e.target.name, wrong(e.target.name))
})
form.addEventListener('focusout', (e) => {
  if (['email', 'phone'].includes(e.target.name)) error(e.target.name, wrong(e.target.name))
})

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const bad = ['name', 'email', 'phone', 'message'].filter((n) => { const w = wrong(n); error(n, w); return w })
  if (bad.length) return el[bad[0]].focus()
  const text = [
    `Hi Pravin, I'm ${value('name')}.`,
    value('subject') && `Subject: ${value('subject')}`,
    value('message'),
    value('email') && `Email: ${value('email')}`,
    value('phone') && `Phone: ${value('phone')}`,
  ].filter(Boolean).join('\n')
  const link = `${cx.querySelector('[data-cx-wa]').href.split('?')[0]}?text=${encodeURIComponent(text)}`
  done.querySelector('[data-cx-first]').textContent = value('name').split(/\s+/)[0]
  done.querySelector('[data-cx-preview]').textContent = text
  done.querySelector('[data-cx-again]').href = link
  const mail = done.querySelector('[data-cx-mail]')
  mail.href = `${mail.href.split('?')[0]}?subject=${encodeURIComponent(value('subject') || 'Training enquiry')}&body=${encodeURIComponent(text)}`
  window.goatcounter?.count?.({ path: `whatsapp ${location.pathname} contact form`, title: 'WhatsApp: contact form', event: true })
  open(link, '_blank', 'noopener')
  form.hidden = true
  form.style.display = 'none'
  done.hidden = false
  done.focus({ preventScroll: true })
  cx.querySelector('.cx-panel').scrollIntoView({ block: 'start', behavior: moves ? 'smooth' : 'auto' })
  rings?.finish(true)
})
done.querySelector('[data-cx-edit]').addEventListener('click', () => {
  done.hidden = true
  form.hidden = false
  form.style.display = ''
  rings?.finish(false)
  el.message.focus()
})

const copy = cx.querySelector('.cx-copy')
copy.addEventListener('click', async () => {
  const label = copy.firstElementChild
  try {
    await navigator.clipboard.writeText(copy.dataset.copy)
    label.textContent = 'Copied'
    copy.classList.add('ok')
  } catch { label.textContent = 'Press and hold' }
  setTimeout(() => { label.textContent = 'Copy'; copy.classList.remove('ok') }, 2200)
})

// The 3D piece loads only when the section is near, and the section works without it.
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return
  io.disconnect()
  import('./rings.js')
    .then((m) => { rings = m.start(scene, cx, moves); progress(); scene.classList.add('on') })
    .catch((err) => console.error(err))
}, { rootMargin: '600px' }).observe(cx)
