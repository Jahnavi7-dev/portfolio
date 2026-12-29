// ─────────────────────────────────────────────────────────────
//  Night sky background, reused by every scene.
//  Colours come from `sky` and `skyArt` in src/data/theme.ts.
//  The star layer is a [data-layer="stars"] element so a scene
//  can move it for parallax.
// ─────────────────────────────────────────────────────────────

import { sky, skyArt } from '../data/theme'
import './scenes.css'

export type SkyName = keyof typeof sky

/** Star positions from a fixed seed, so they don't jump between renders. */
function makeStars(count: number, seed: number) {
  let s = seed
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  return Array.from({ length: count }, (_, i) => ({
    x: rand() * 1000,
    y: rand() * 1000,
    r: 0.8 + rand() * 1.8,
    warm: rand() > 0.8,
    twinkle: i % 5 === 0,
    delay: (rand() * 4).toFixed(2),
  }))
}

const STARS = makeStars(90, 7)

export function Stars({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
      {STARS.map((st, i) => (
        <circle
          key={i}
          cx={st.x}
          cy={st.y}
          r={st.r}
          fill={st.warm ? skyArt.starWarm : skyArt.star}
          className={st.twinkle ? 'sky-twinkle' : undefined}
          style={st.twinkle ? { animationDelay: `${st.delay}s` } : undefined}
          opacity={0.85}
        />
      ))}
    </svg>
  )
}

export function Sky({ name, stars = true, className = '' }: { name: SkyName; stars?: boolean; className?: string }) {
  const [top, bottom] = sky[name]
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ background: `linear-gradient(180deg, ${top}, ${bottom})` }}
    >
      {/* taller than the sky so it can drift without showing an edge */}
      {stars && (
        <div data-layer="stars" className="absolute inset-x-0 -top-[10%] h-[120%]">
          <Stars className="h-full w-full" />
        </div>
      )}
    </div>
  )
}
