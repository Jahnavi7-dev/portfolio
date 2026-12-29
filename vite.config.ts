import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync } from 'node:fs'

/**
 * The site's public address. Share previews (og:image, twitter:image, og:url)
 * need full URLs. Placeholder until the site is deployed: change this one line.
 */
const SITE_URL = 'https://portfolio-self-alpha-88.vercel.app'

// Fills %SITE_URL% in index.html.
function siteUrl(): Plugin {
  return { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL.replace(/\/$/, '')) }
}

// Prints a reminder in the terminal if public/resume.pdf hasn't been added yet.
function resumeReminder(): Plugin {
  const warn = () => {
    if (!existsSync('public/resume.pdf')) {
      console.warn('\n⚠️  public/resume.pdf is missing: the Resume buttons will 404 until you add it.\n')
    }
  }
  return { name: 'resume-reminder', buildStart: warn }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), resumeReminder(), siteUrl()],
})
