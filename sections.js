// Builds the HTML for each <!-- #name --> slot from content.js. Returns '' when there is nothing real to show.
import { existsSync } from 'node:fs'

const WA = 'https://wa.me/919175200391'
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const each = (list, fn) => list.map(fn).join('\n')
const file = (path) => {
  if (!existsSync(`public${path}`)) throw new Error(`content.js points to public${path}, which does not exist`)
  return esc(path)
}

// Without its sample sections. Used for the real domain, where made-up details must never appear.
const EMPTY = { qualifications: [], areas: [], prices: [], reviews: null, sampleWeek: null, video: null, faq: [] }
export const realOnly = (c) => {
  const real = { ...c, samples: [] }
  for (const name of c.samples) real[name] = EMPTY[name]
  if (c.samples.includes('areas')) real.city = ''
  return real
}

const tagFor = (c) => (name) => (c.samples.includes(name) ? ' <span class="tag">Sample</span>' : '')

export const sections = (c, tag = tagFor(c)) => ({
  qualifications: () => c.qualifications.length && `
<section class="lit" id="qualifications"><div class="wrap sec">
  <h2>Pravin's qualifications${tag('qualifications')}</h2>
  <ul class="certs">
    ${each(c.qualifications, (q) => `<li class="glass">${q.image ? `<a href="${file(q.image)}" target="_blank"><img src="${file(q.image)}" alt="Certificate: ${esc(q.name)}. Opens full size" loading="lazy"></a>` : ''}<h3>${esc(q.name)}</h3><p>${esc(q.issuer)}${q.year ? `, ${esc(q.year)}` : ''}</p></li>`)}
  </ul>
</div></section>`,

  'qualifications-link': () => c.qualifications.length && '<p class="note"><a class="link" href="/#qualifications">See Pravin\'s qualifications</a></p>',

  areas: () => c.city && `
<div class="areas glass" id="areas"><h3>In person in ${esc(c.city)}${tag('areas')}</h3>${c.areas.length ? `<p>Home training in ${esc(new Intl.ListFormat('en-IN').format(c.areas))}.</p>` : ''}<p>Live somewhere else? Train with Pravin online.</p></div>`,

  'contact-location': () => c.city && `<div class="cx-way"><span class="cx-what">Location${tag('areas')}</span><span class="cx-place">${esc(c.city)}</span></div>`,

  'business-data': () => c.city && !c.samples.includes('areas') && `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Pravin Elite Fitness',
    url: 'https://pravinelitefit.com/',
    image: 'https://pravinelitefit.com/img/share.jpg',
    telephone: '+919175200391',
    email: 'Pravinelitefitness@gmail.com',
    address: { '@type': 'PostalAddress', addressLocality: c.city, addressCountry: 'IN' },
    areaServed: [c.city, ...c.areas],
  }).replace(/</g, '\\u003c')}</script>`,

  prices: () => c.prices.length && `
<section class="lit" id="prices"><div class="wrap sec">
  <h2>What it costs${tag('prices')}</h2>
  <ul class="prices">
    ${each(c.prices, (p) => `<li class="glass"><h3>${esc(p.plan)}</h3><p class="from">from <strong>${esc(p.from)}</strong></p>${p.note ? `<p>${esc(p.note)}</p>` : ''}<a class="go" data-wa="the price of the ${esc(p.plan)}" href="${WA}">Ask for your price</a></li>`)}
  </ul>
</div></section>`,

  reviews: () => c.reviews && `
<div class="google" id="reviews">
  <div class="google-head"><h3>Google reviews${tag('reviews')}</h3><a class="link" href="${esc(c.reviews.link)}" target="_blank" rel="noopener">Read them all on Google</a></div>
  <ul>${each(c.reviews.items, (r) => `<li class="glass"><blockquote>${esc(r.text)}</blockquote><p>${esc(r.name)}</p></li>`)}</ul>
</div>`,

  'sample-week': () => {
    if (!c.sampleWeek) return ''
    const { week, day } = c.sampleWeek
    const most = Math.max(...week.map((d) => d.minutes))
    return `
<section class="lit" id="sample-week"><div class="wrap sec">
  <div class="week-head"><h2>A week on the <span class="nb">45-day</span> challenge${tag('sampleWeek')}</h2><p>This is an example. Pravin sets your own plan around your level, schedule and food.</p></div>
  <ol class="week glass" data-scrub="enter">
    ${each(week, (d) => `<li${d.minutes ? '' : ' class="rest"'} style="--m:${(d.minutes / most).toFixed(2)}"><i aria-hidden="true"></i><b>${esc(d.day)}</b><span>${esc(d.focus)}</span><span class="mins">${d.minutes ? `${esc(d.minutes)} min` : ''}</span></li>`)}
  </ol>
  <h3 class="day-title">${esc(day.title)}</h3>
  <div class="day">
    <div class="glass"><h4>Training</h4><dl>${each(day.exercises, ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)}</dl></div>
    <div class="glass"><h4>Meals</h4><dl class="meals">${each(day.meals, ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)}</dl></div>
  </div>
</div></section>`
  },

  video: () => c.video && `
<section class="lit" id="coaching"><div class="wrap sec clip">
  <div class="reel glass"><video controls playsinline preload="none" src="${file(c.video.src)}" poster="${file(c.video.poster)}" width="${esc(c.video.width)}" height="${esc(c.video.height)}"></video></div>
  <div><h2>Watch Pravin coach${tag('video')}</h2><p>${esc(c.video.text)}</p></div>
</div></section>`,

  faq: () => each(c.faq, (f) => `<details class="glass"><summary><span>${esc(f.q)}${tag('faq')}</span></summary><p>${esc(f.a)}</p></details>`),

  analytics: () => c.goatcounter && `<script data-goatcounter="https://${esc(c.goatcounter)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`,

  'privacy-analytics': () => c.goatcounter
    ? '<p>We use GoatCounter to count page visits and taps on the WhatsApp buttons. It records the page, the site you came from, and your browser, device system, language, screen size and country. It does not store your IP address. It sets no cookies and does not follow you to other sites. We use the totals to see which pages are useful.</p>'
    : '<p>We do not use analytics or advertising trackers, and this site sets no cookies.</p>',
})
