# Pravin Elite Fitness website

A redesign of pravinelitefit.com. The live site is not touched by anything here.

    npm install
    npm run dev      # local site
    npm run build    # static files in dist/, ready for any web host

- `index.html`, `services-personal-training/`, `transformations-fitness-journey/`: the pages, at the same addresses as the live site
- `partials/`: shared header and footer
- `content.js`: qualifications, city and areas, prices, Google reviews, sample week, coaching video, extra questions and the visitor-count code. Names listed in its `samples` hold made-up details: they carry a "Sample" tag on the preview and are left out of builds for the real domain, including a plain `npm run build`. `sections.js` turns it all into HTML
- `public/sample/`: placeholder certificate and video. Delete once the real ones are in
- `contact-design/`: review page for the new contact section, not linked and kept out of search. The section itself is `partials/contact.html`, `src/contact.css`, `src/contact.js` and `src/rings.js` (the 3D rings). Delete the page once the section is in use
- `privacy/`: update it if the web host, the form or the tracking changes
- `src/barbell.js`: the 3D barbell and its scroll keyframes (`K`)
- `src/main.js`: menu, form and WhatsApp links. Change the number at the top, and in the plain links in `partials/` and the pages
- `public/img/still-*.webp`: stills of the barbell (re-capture them if plate colours change), shown when a visitor prefers reduced motion, saves data or has no WebGL
- `404.html`: the "page not found" page. The web host must be set to use it
- `partials/share.html`, `public/img/share.jpg`: the picture and text shown when a link is shared
- `public/sitemap.xml`: add new pages here
- `.github/workflows/pages.yml`: builds the site and puts it on GitHub Pages on every push to `main`. In the repository, Settings > Pages > Source must be "GitHub Actions". It reads the address from that page too, so links work under `/praveenelite/` now and on pravinelitefit.com later. Under `/praveenelite/` the pages ask search engines not to list them
