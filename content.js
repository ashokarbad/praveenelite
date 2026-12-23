// Details that only Pravin can give. A section with no details here is left out of the built site entirely,
// so visitors never see an empty box. Fill one in, push to main, and it appears.
// This repository is public: only put approved text here. Preview a draft with CONTENT=/path/to/draft.js npm run dev
export default {
  // { name: 'Certificate name', issuer: 'Who issued it', year: '2022', image: '/img/cert-1.webp' }   year and image are optional
  qualifications: [],

  // city: 'City', areas: ['Area one', 'Area two']   Also tells Google where Pravin works.
  city: '',
  areas: [],

  // { plan: '45-day challenge', from: '₹0,000', note: 'What it covers' }
  prices: [],

  // The "share" link of Pravin's Google Business profile
  googleReviews: '',

  // week: seven of { day: 'Mon', focus: 'Lower body', minutes: 45 }, with minutes: 0 for rest
  // day: { title, exercises: [['Goblet squat', '3 × 10']], meals: [['Breakfast', 'What to eat']] }
  sampleWeek: null,

  // { src: '/video/coaching.mp4', poster: '/video/coaching.webp', width: 1080, height: 1920, text: 'What the clip shows' }
  video: null,

  // { q: 'Question?', a: 'Answer.' }   Added after the questions already on the home page
  faq: [],

  // The code from goatcounter.com, for example 'pravinelitefit'. Empty means no tracking at all.
  goatcounter: '',
}
