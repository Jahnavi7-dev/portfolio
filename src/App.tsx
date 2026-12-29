import { lazy, Suspense, useEffect, useState } from 'react'
import { TopBar } from './components/TopBar'
import { AssemblyScene } from './scenes/assembly/AssemblyScene'
import { GiantScene } from './scenes/giant/GiantScene'
import { ProjectScenes } from './scenes/projects/ProjectScenes'
import { TrailScene } from './scenes/trail/TrailScene'
import { FanScene } from './scenes/fan/FanScene'
import { SunriseScene } from './scenes/sunrise/SunriseScene'
import { SkyStack } from './scenes/SkyStack'
import { marvelReady } from './sections/Marvel'
import { Footer, FOOTER_PILL } from './sections/Contact'

// The design-check page for Jarvis, only loaded when someone opens /#poses.
const PosePage = lazy(() => import('./pages/PosePage'))

function useHash() {
  const [hash, setHash] = useState(() => (typeof window === 'undefined' ? '' : window.location.hash))
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

/** Pause the idle loops while the browser tab is hidden (scenes.css). */
function usePauseWhenHidden() {
  useEffect(() => {
    const sync = () => document.documentElement.toggleAttribute('data-tab-hidden', document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
}

export default function App() {
  const hash = useHash()
  usePauseWhenHidden()
  // the "When I'm not coding" scene only shows once every pick has its "why" line
  const fan = marvelReady()

  if (hash === '#poses') {
    return (
      <Suspense fallback={null}>
        <PosePage />
      </Suspense>
    )
  }

  return (
    // relative: the footer is placed at the very bottom of the page, over the sunrise
    <div className="relative">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-glow focus:px-4 focus:py-2 focus:font-bold focus:text-ink"
      >
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="motion-reduce:bg-gradient-to-b motion-reduce:from-night motion-reduce:via-night-2 motion-reduce:to-[#2a1550]">
        <AssemblyScene />
        <ProjectScenes />
        <GiantScene />
        <TrailScene links={{ in: 'skills>education', out: fan ? 'education>fun' : null }} />
        {fan && <FanScene links={{ in: 'education>fun', out: 'fun>contact' }} />}
        <SunriseScene links={{ in: fan ? 'fun>contact' : null }} />
      </main>
      {/* a real footer landmark, after <main>, drawn on the sunrise where the scene leaves room for it */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-6 wide:pb-3">
        <Footer className={`pointer-events-auto ${FOOTER_PILL}`} />
      </footer>
      {/* the sky behind everything; after the scenes so its scroll triggers are made last */}
      <SkyStack />
    </div>
  )
}
