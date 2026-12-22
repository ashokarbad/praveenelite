import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Replaces <!-- @name --> with partials/name.html, so the header and footer live in one place.
const partials = () => ({
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace(/<!-- @([\w-]+) -->/g, (_, n) => readFileSync(resolve('partials', `${n}.html`), 'utf8')),
  },
  handleHotUpdate: ({ file, server }) => {
    if (file.includes('/partials/')) server.ws.send({ type: 'full-reload' })
  },
})

export default defineConfig({
  plugins: [partials()],
  build: {
    rollupOptions: {
      input: {
        home: resolve('index.html'),
        notFound: resolve('404.html'),
        services: resolve('services-personal-training/index.html'),
        transformations: resolve('transformations-fitness-journey/index.html'),
      },
    },
  },
})
