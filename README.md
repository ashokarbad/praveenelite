# Pravin Elite Fitness website

A redesign of pravinelitefit.com. The live site is not touched by anything here.

    npm install
    npm run dev      # local site
    npm run build    # static files in dist/, ready for any web host

- `index.html`, `services-personal-training/`, `transformations-fitness-journey/`: the pages, at the same addresses as the live site
- `partials/`: shared header and footer
- `src/barbell.js`: the 3D barbell and its scroll keyframes (`K`)
- `src/main.js`: menu, form and WhatsApp links. Change the number at the top, and in the plain links in `partials/` and the pages
- `public/img/still-*.webp`: stills of the barbell (re-capture them if plate colours change), shown when a visitor prefers reduced motion, saves data or has no WebGL
- `404.html`: the "page not found" page. The web host must be set to use it
- `partials/share.html`, `public/img/share.jpg`: the picture and text shown when a link is shared
- `public/sitemap.xml`: add new pages here
