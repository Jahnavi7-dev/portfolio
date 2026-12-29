// Build-time only: renders the page to HTML so the first screen (name,
// tagline, every section's text) is in index.html before any JavaScript runs.
// Used by scripts/prerender.mjs; never shipped to the browser.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
