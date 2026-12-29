// Runs after `vite build` (see the "build" script in package.json):
//  1. renders the page to HTML (dist-ssr/entry-server.js) and puts it in dist/index.html,
//     so the name and tagline show before any JavaScript has loaded;
//  2. preloads the three font files;
//  3. inlines the stylesheet, so the first paint doesn't wait for a second request;
//  4. loads the app's script once the page has painted in its fonts.
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const dist = resolve('dist')
const ssrDir = resolve('dist-ssr')
const { render } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href)
let html = readFileSync(resolve(dist, 'index.html'), 'utf8')

// 1. the rendered page
const body = render()
if (!html.includes('<div id="root"></div>')) throw new Error('prerender: <div id="root"></div> not found in dist/index.html')
html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`)

// 2. preload the fonts the first screen uses
const assets = readdirSync(resolve(dist, 'assets'))
const fonts = ['fredoka-latin-wght-normal', 'atkinson-hyperlegible-latin-400-normal', 'atkinson-hyperlegible-latin-700-normal']
  .map((name) => assets.find((f) => f.startsWith(name) && f.endsWith('.woff2')))
  .filter(Boolean)
const preloads = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`).join('\n    ')

// 3. inline the stylesheet
html = html.replace(/<link rel="stylesheet" crossorigin href="\/assets\/([^"]+\.css)">/, (_, file) => {
  const css = readFileSync(resolve(dist, 'assets', file), 'utf8')
  return `<style>${css}</style>`
})
html = html.replace('</title>', `</title>\n    ${preloads}`)

// 4. start the app once the page has painted in its own fonts: the prerendered
//    page already works without JavaScript (every link is a plain link), so
//    the name and tagline come first, then the script brings the scenes to life.
//    (At most 2 s, so a slow font never holds it back.)
const loader = (src) => `(function () {
  var done = false
  var load = function () {
    if (done) return
    done = true
    var s = document.createElement('script')
    s.type = 'module'
    s.crossOrigin = ''
    s.src = '${src}'
    document.head.appendChild(s)
  }
  // after the first paint (the browser's own signal), one more frame, then load
  var afterPaint = function () {
    var next = function () { requestAnimationFrame(function () { setTimeout(load) }) }
    try {
      var o = new PerformanceObserver(function (list) {
        if (list.getEntries().some(function (e) { return e.name === 'first-contentful-paint' })) { o.disconnect(); next() }
      })
      o.observe({ type: 'paint', buffered: true })
    } catch (e) { next() }
  }
  var f = document.fonts
  var faces = ['400 1em "Atkinson Hyperlegible"', '700 1em "Atkinson Hyperlegible"', '600 1em "Fredoka Variable"']
  ;(f ? Promise.all(faces.map(function (d) { return f.load(d) })) : Promise.resolve()).then(afterPaint, afterPaint)
  setTimeout(load, 2000) // never wait longer than this
})()`
html = html.replace(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/, (_, src) =>
  `<script>${loader(src)}</script>`)
if (!html.includes("s.type = 'module'")) throw new Error('prerender: entry <script> not found')
new Function(loader('/check.js')) // throws if the loader isn't valid JavaScript

writeFileSync(resolve(dist, 'index.html'), html)
rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerender: ${(body.length / 1024).toFixed(1)} kB of page HTML, ${fonts.length} fonts preloaded, stylesheet inlined`)
