// Details that only Pravin can give. To replace one: edit it here, take its name out of `samples`, and push to main.
// A section with nothing in it is left out of the site. This repository is public, so keep private things out.
export default {
  // Sections still showing made-up details. Each gets a "Sample" tag on the page,
  // and is left out completely when the site is built for its own domain (pravinelitefit.com).
  samples: ['qualifications', 'prices', 'reviews', 'sampleWeek', 'video', 'faq'],

  // image is a photo of the certificate, in public/img. It is optional, and so is year
  qualifications: [
    { name: 'Sample certificate one', issuer: 'Name of the issuer', year: 'Year', image: '/sample/certificate.webp' },
    { name: 'Sample certificate two', issuer: 'Name of the issuer', year: 'Year', image: '/sample/certificate.webp' },
  ],
  // Also tells Google where Pravin works
  city: 'Pune',
  areas: [], // neighbourhoods Pravin visits for home training, for example ['Area one', 'Area two']
  prices: [
    { plan: '45-day challenge', from: '₹0,000', note: '1:1 training sessions, nutrition sessions and daily follow-ups.' },
    { plan: '90-day challenge', from: '₹0,000', note: '1:1 training sessions, nutrition sessions and daily follow-ups.' },
    { plan: 'Nutrition plan', from: '₹0,000', note: 'A customised meal plan with daily follow-ups.' },
  ],
  // link: the "share" link of Pravin's Google Business profile. items: two or three real reviews, copied word for word
  reviews: {
    link: 'https://www.google.com/maps',
    items: [
      { name: 'Client name', text: 'A real Google review goes here, in the client\'s own words.' },
      { name: 'Client name', text: 'A real Google review goes here, in the client\'s own words.' },
      { name: 'Client name', text: 'A real Google review goes here, in the client\'s own words.' },
    ],
  },
  // Put the clip and its cover picture in public/video. width and height are the clip's own
  video: { src: '/sample/video.mp4', poster: '/sample/video.webp', width: 720, height: 1280, text: 'A short clip of Pravin correcting form during a real session.' },
  // The code from goatcounter.com, for example 'pravinelitefit'. Empty means no tracking at all
  goatcounter: '',
  // minutes: 0 is a rest day
  sampleWeek: {
    week: [
      { day: 'Mon', focus: 'Lower body strength', minutes: 45 },
      { day: 'Tue', focus: 'Brisk walk and mobility', minutes: 30 },
      { day: 'Wed', focus: 'Upper body strength', minutes: 45 },
      { day: 'Thu', focus: 'Rest', minutes: 0 },
      { day: 'Fri', focus: 'Full body strength', minutes: 45 },
      { day: 'Sat', focus: 'Cardio and core', minutes: 30 },
      { day: 'Sun', focus: 'Rest', minutes: 0 },
    ],
    day: {
      title: 'Monday in detail',
      exercises: [['Warm-up', '5 min'], ['Goblet squat', '3 × 10'], ['Dumbbell Romanian deadlift', '3 × 10'], ['Reverse lunge', '3 × 8 each leg'], ['Glute bridge', '3 × 12'], ['Plank', '3 × 30 sec']],
      meals: [['Breakfast', 'Moong dal chilla with paneer, and curd'], ['Lunch', 'Two rotis, dal, sabzi and salad'], ['Snack', 'Roasted chana and a fruit'], ['Dinner', 'Paneer or egg bhurji, vegetables and a small bowl of rice']],
    },
  },
  faq: [
    { q: 'What if I miss a session?', a: 'Tell Pravin at least 12 hours before and he will move it to another time that week. A session cancelled later than that counts as used.' },
    { q: 'Can I get a refund?', a: 'If you stop within the first 7 days, you get back the fee for the sessions you have not used. After that, you can pause your plan for illness or travel.' },
    { q: 'Can I follow the plan as a vegetarian?', a: 'Yes. Meal plans are built around the food you already eat, with protein from dal, paneer, curd, soya and sprouts.' },
    { q: 'Do I need equipment at home?', a: 'No. You can start with your body weight and a mat. If you have dumbbells or bands, Pravin will use them in your plan.' },
  ],
}
