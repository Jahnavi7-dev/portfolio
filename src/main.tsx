import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// index.html arrives with the page already rendered (scripts/prerender.mjs):
// attach to it. The design-check page (/#poses) isn't prerendered, so it starts fresh.
if (root.hasChildNodes() && window.location.hash !== '#poses') hydrateRoot(root, app)
else {
  root.textContent = ''
  createRoot(root).render(app)
}
