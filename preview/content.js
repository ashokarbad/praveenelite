// SAMPLE details for the review copy at /preview/. None of this is real or approved, including the refund and missed-session rules.
export default {
  sample: true,
  qualifications: [
    { name: 'Sample certificate one', issuer: 'Name of the issuer', year: 'Year', image: '/sample/certificate.webp' },
    { name: 'Sample certificate two', issuer: 'Name of the issuer', year: 'Year', image: '/sample/certificate.webp' },
  ],
  city: 'Your City',
  areas: ['Area One', 'Area Two', 'Area Three'],
  prices: [
    { plan: '45-day challenge', from: '₹0,000', note: '1:1 training sessions, nutrition sessions and daily follow-ups.' },
    { plan: '90-day challenge', from: '₹0,000', note: '1:1 training sessions, nutrition sessions and daily follow-ups.' },
    { plan: 'Nutrition plan', from: '₹0,000', note: 'A customised meal plan with daily follow-ups.' },
  ],
  googleReviews: 'https://www.google.com/maps',
  video: { src: '/sample/video.mp4', poster: '/sample/video.webp', width: 720, height: 1280, text: 'A short clip of Pravin correcting form during a real session.' },
  goatcounter: '',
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
