import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { sections } from './sections.js'

const { default: content } = await import(pathToFileURL(resolve(process.env.CONTENT || 'content.js')).href)
const slots = sections(content)

// Replaces <!-- @name --> with partials/name.html, so the header and footer live in one place,
// and <!-- #name --> with that section from sections.js, or with nothing when content.js has no details for it.
const partials = () => ({
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replace(/<!-- @([\w-]+) -->/g, (_, n) => readFileSync(resolve('partials', `${n}.html`), 'utf8'))
        .replace(/<!-- #([\w-]+) -->/g, (_, n) => slots[n]() || ''),
  },
  handleHotUpdate: ({ file, server }) => {
    if (file.includes('/partials/')) server.ws.send({ type: 'full-reload' })
  },
})

// '/' on the real domain, '/praveenelite/' on the GitHub Pages preview. The deploy workflow sets it.
const base = process.env.BASE_PATH || '/'

// Vite adds the base to images, styles and scripts, but not to links between pages.
// Any address other than the real domain's is a preview, so it is also kept out of search results.
const subfolder = () => ({
  name: 'subfolder',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => {
      if (base === '/') return html
      html = html.replace(/(<a\b[^>]*?\shref=")\/(?!\/)/g, `$1${base}`)
      return html.includes('name="robots"') ? html : html.replace('</head>', '<meta name="robots" content="noindex">\n</head>')
    },
  },
})

export default defineConfig({
  base,
  plugins: [partials(), subfolder()],
  build: {
    rollupOptions: {
      input: {
        home: resolve('index.html'),
        notFound: resolve('404.html'),
        services: resolve('services-personal-training/index.html'),
        privacy: resolve('privacy/index.html'),
        transformations: resolve('transformations-fitness-journey/index.html'),
      },
    },
  },
})
