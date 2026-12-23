// Builds the HTML for each <!-- #name --> slot from content.js. Returns '' when there is nothing real to show.
import { existsSync } from 'node:fs'

const WA = 'https://wa.me/919175200391'
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const each = (list, fn) => list.map(fn).join('\n')
const file = (path) => {
  if (!existsSync(`public${path}`)) throw new Error(`content.js points to public${path}, which does not exist`)
  return esc(path)
}

export const sections = (c) => ({
  // Only on the review copy (content.sample): says the details are not real and jumps to each new section.
  'review-bar': () => c.sample && `
<nav class="review" aria-label="New sections"><b>Sample details, not real</b><a href="/#qualifications">Certificates</a><a href="/#coaching">Video</a><a href="/#areas">Areas</a><a href="/#sample-week">Sample week</a><a href="/#prices">Prices</a><a href="/#reviews">Reviews</a><a href="/#questions">Questions</a></nav>`,

  qualifications: () => c.qualifications.length && `
<section class="wrap sec split" id="qualifications">
  <h2>Pravin's qualifications</h2>
  <ul class="certs">
    ${each(c.qualifications, (q) => `<li><h3>${esc(q.name)}</h3><p>${esc(q.issuer)}${q.year ? `, ${esc(q.year)}` : ''}</p>${q.image ? `<a class="link" href="${file(q.image)}" target="_blank" aria-label="View certificate: ${esc(q.name)}">View certificate</a>` : ''}</li>`)}
  </ul>
</section>`,

  'qualifications-link': () => c.qualifications.length && '<p class="note"><a class="link" href="/#qualifications">See Pravin\'s qualifications</a></p>',

  areas: () => c.city && `
<div class="areas" id="areas"><h3>In person in ${esc(c.city)}</h3>${c.areas.length ? `<p>Home training in ${esc(new Intl.ListFormat('en-IN').format(c.areas))}.</p>` : ''}<p>Live somewhere else? Train with Pravin online.</p></div>`,

  'business-data': () => c.city && `<script type="application/ld+json">${JSON.stringify({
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
<section class="wrap sec" id="prices">
  <h2>What it costs</h2>
  <ul class="prices">
    ${each(c.prices, (p) => `<li><h3>${esc(p.plan)}</h3><p class="from">from <strong>${esc(p.from)}</strong></p>${p.note ? `<p>${esc(p.note)}</p>` : ''}<a class="link" data-wa="the price of the ${esc(p.plan)}" href="${WA}">Ask for your price</a></li>`)}
  </ul>
</section>`,

  reviews: () => c.googleReviews && `<div class="also" id="reviews"><p>Read what clients have written on Google.</p><a class="link" href="${esc(c.googleReviews)}" target="_blank" rel="noopener">See Google reviews</a></div>`,

  'sample-week': () => {
    if (!c.sampleWeek) return ''
    const { week, day } = c.sampleWeek
    const most = Math.max(...week.map((d) => d.minutes))
    return `
<section class="lift" id="sample-week"><div class="wrap sec">
  <div class="week-head"><h2>A week on the <span class="nb">45-day</span> challenge</h2><p>This is an example. Pravin sets your own plan around your level, schedule and food.</p></div>
  <ol class="week" data-scrub="enter">
    ${each(week, (d) => `<li${d.minutes ? '' : ' class="rest"'} style="--m:${(d.minutes / most).toFixed(2)}"><i aria-hidden="true"></i><b>${esc(d.day)}</b><span>${esc(d.focus)}</span><span class="mins">${d.minutes ? `${esc(d.minutes)} min` : ''}</span></li>`)}
  </ol>
  <h3 class="day-title">${esc(day.title)}</h3>
  <div class="day">
    <div><h4>Training</h4><dl>${each(day.exercises, ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)}</dl></div>
    <div><h4>Meals</h4><dl class="meals">${each(day.meals, ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)}</dl></div>
  </div>
</div></section>`
  },

  video: () => c.video && `
<section class="dark" id="coaching"><div class="wrap sec clip">
  <video controls playsinline preload="none" src="${file(c.video.src)}" poster="${file(c.video.poster)}" width="${esc(c.video.width)}" height="${esc(c.video.height)}"></video>
  <div><h2>Watch Pravin coach</h2><p>${esc(c.video.text)}</p></div>
</div></section>`,

  faq: () => each(c.faq, (f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`),

  analytics: () => c.goatcounter && `<script data-goatcounter="https://${esc(c.goatcounter)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`,

  'privacy-analytics': () => c.goatcounter
    ? '<p>We use GoatCounter to count page visits and taps on the WhatsApp buttons. It records the page, the site you came from, and your browser, device system, language, screen size and country. It does not store your IP address. It sets no cookies and does not follow you to other sites. We use the totals to see which pages are useful.</p>'
    : '<p>We do not use analytics or advertising trackers, and this site sets no cookies.</p>',
})
