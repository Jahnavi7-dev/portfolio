// Makes public/og-image.png (1200×630), the picture shown when the site is
// shared: Jarvis glowing on the night sky, with the name and tagline.
// Everything comes from the site itself: the midnight sky, the Jarvis drawing
// (from the design-check page, /#poses) and the text from src/data/resume.ts.
//
//   npm run build        (the picture is taken from the built site in dist/)
//   npm run og-image
//
// Uses Playwright's Chromium (a dev-only tool): npx playwright install chromium
import { preview } from 'vite'
import { chromium } from 'playwright'

const server = await preview({ preview: { port: 4399, strictPort: false }, logLevel: 'silent' })
const base = server.resolvedUrls.local[0].replace(/\/$/, '')
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })

try {
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  const { skyHtml, name, tagline } = await page.evaluate(() => ({
    skyHtml: document.querySelector('[data-sky="midnight"]').innerHTML,
    name: document.querySelector('h1').textContent.trim(),
    tagline: document.querySelector('h1 + p').textContent.trim(),
  }))

  // Jarvis flying, at full glow, from the design-check page
  await page.evaluate(() => (location.hash = '#poses'))
  await page.getByRole('button', { name: 'Blazing (full power)' }).click()
  await page.getByRole('button', { name: 'Flying', exact: true }).click()
  await page.waitForTimeout(400)
  // the big drawing: the largest Jarvis on the page whose title says "flying"
  const jarvisHtml = await page.evaluate(() => {
    const flying = [...document.querySelectorAll('svg.jarvis')].filter((s) => /flying$/i.test(s.querySelector('title')?.textContent ?? ''))
    return flying.sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]?.outerHTML
  })
  if (!jarvisHtml) throw new Error('make-og-image: the flying Jarvis was not found on /#poses')

  const glow = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-glow').trim())
  await page.evaluate(
    ({ skyHtml, jarvisHtml, name, tagline, glow }) => {
      document.body.innerHTML = `
        <div id="card" style="position:fixed;inset:0;width:1200px;height:630px;overflow:hidden">
          <div style="position:absolute;inset:0">${skyHtml}</div>
          <div style="position:absolute;left:740px;top:70px;width:440px;height:440px;border-radius:50%;
                      background:radial-gradient(circle, color-mix(in srgb, ${glow} 45%, transparent) 0%, transparent 65%)"></div>
          <div style="position:absolute;left:770px;top:60px;width:380px;height:510px">${jarvisHtml}</div>
          <div style="position:absolute;left:84px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center;color:#fff">
            <p style="margin:0;font:600 30px/1.2 var(--font-display);letter-spacing:0.14em;text-transform:uppercase;color:${glow}">Portfolio</p>
            <h1 style="margin:14px 0 0;font:700 92px/1.02 var(--font-display)">${name}</h1>
            <p style="margin:26px 0 0;font:400 38px/1.3 var(--font-body);color:rgba(255,255,255,0.9)">${tagline}</p>
          </div>
        </div>`
      const svg = document.querySelector('#card svg.jarvis')
      svg.style.width = '100%'
      svg.style.height = '100%'
    },
    { skyHtml, jarvisHtml, name, tagline, glow },
  )
  await page.evaluate(() => document.fonts.ready)
  await page.locator('#card').screenshot({ path: 'public/og-image.png' })
  console.log('make-og-image: wrote public/og-image.png (1200×630)')
} finally {
  await browser.close()
  await new Promise((r) => server.httpServer.close(r))
}
