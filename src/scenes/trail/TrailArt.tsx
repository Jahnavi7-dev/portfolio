// ─────────────────────────────────────────────────────────────
//  The firefly trail's art: dark hills, fireflies, and the trail
//  itself (a row of dots that light up behind Jarvis, and three
//  milestones). All decorative: hidden from screen readers.
//
//  The trail is a smooth curve through four points: where he comes
//  in, the school milestone, the university milestone and the end
//  (the certificates). On small screens and with reduced motion the
//  points are fixed (SMALL, in % of the art box); on wide screens
//  the timeline measures them beside the panels and moves the dots.
// ─────────────────────────────────────────────────────────────

import type { CSSProperties } from 'react'
import { trailArt as t } from '../../data/theme'

export type Pt = { x: number; y: number }

/** Phones and reduced motion: the trail in % of the art box (start, school, university, end). */
export const SMALL: Pt[] = [
  { x: 50, y: 104 },
  { x: 24, y: 80 },
  { x: 74, y: 56 },
  { x: 38, y: 30 },
]

/** A point on the smooth curve through `pts`: s = 0 at the first point, 1 at the second, and so on. */
export function along(pts: Pt[], s: number): Pt {
  const n = pts.length - 1
  const i = Math.max(0, Math.min(Math.floor(s), n - 1))
  const u = Math.max(0, Math.min(s - i, 1))
  const p0 = pts[Math.max(i - 1, 0)]
  const p1 = pts[i]
  const p2 = pts[i + 1]
  const p3 = pts[Math.min(i + 2, n)]
  const u2 = u * u
  const u3 = u2 * u
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3)
  return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) }
}

/** Dots per stretch of trail, and where each one sits (in "s" along the curve). */
export const DOTS_PER_LEG = 10
export const DOT_S = [0, 1, 2].flatMap((i) => Array.from({ length: DOTS_PER_LEG }, (_, j) => i + (j + 0.5) / DOTS_PER_LEG))

const pct = (p: Pt): CSSProperties => ({ left: `${p.x}%`, top: `${p.y}%` })

/** The dots and the three milestones (placed by `left`/`top` here; moved by the timeline on wide screens). */
export function TrailMarks() {
  return (
    <>
      {DOT_S.map((s) => (
        <span key={s} data-anim="dot" className="absolute -mt-1 -ml-1 size-2 rounded-full" style={{ ...pct(along(SMALL, s)), background: t.dot }}>
          <span
            data-anim="dot-lit"
            className="absolute -inset-[3px] rounded-full opacity-0 motion-reduce:opacity-100"
            style={{ background: `radial-gradient(circle, ${t.dotLit} 0 35%, ${t.dotGlow} 55%, transparent 72%)` }}
          />
        </span>
      ))}
      {SMALL.slice(1).map((p, i) => (
        <span
          key={i}
          data-anim="node"
          className="absolute -mt-3 -ml-3 size-6 rounded-full border-2"
          style={{ ...pct(p), background: t.node, borderColor: t.nodeEdge }}
        >
          <span
            data-anim="node-lit"
            className="absolute -inset-3 rounded-full opacity-0 motion-reduce:opacity-100"
            style={{ background: `radial-gradient(circle, ${t.dotLit} 0 22%, ${t.nodeLit} 38%, color-mix(in srgb, ${t.nodeLit} 35%, transparent) 55%, transparent 72%)` }}
          />
        </span>
      ))}
    </>
  )
}

/** Two layers of soft hills along the bottom (the timeline drifts them for parallax). */
export function Hills({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-[30%] ${className}`}>
      <svg data-anim="hills-far" viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-4 h-full w-full">
        <path d="M0 110C120 60 230 70 340 95S560 40 690 70 880 55 1000 80V220H0Z" fill={t.hillFar} />
        <path d="M0 110C120 60 230 70 340 95S560 40 690 70 880 55 1000 80" fill="none" stroke={t.hillRim} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg data-anim="hills-near" viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-6 h-[75%] w-full">
        <path d="M0 120C150 80 260 130 420 105S700 70 820 110 940 100 1000 95V230H0Z" fill={t.hillNear} />
        <path d="M0 120C150 80 260 130 420 105S700 70 820 110 940 100 1000 95" fill="none" stroke={t.hillRim} strokeOpacity={0.6} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

/** Fireflies at fixed, seeded spots, drifting gently (CSS; still with reduced motion). */
const FLIES = (() => {
  let s = 23
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  return Array.from({ length: 14 }, () => ({ x: 4 + r() * 92, y: 18 + r() * 74, time: 5 + r() * 5, delay: -r() * 8, size: 3 + r() * 3 }))
})()

export function Fireflies({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      {FLIES.map((f, i) => (
        <span
          key={i}
          className="firefly absolute rounded-full"
          style={
            {
              left: `${f.x}%`,
              top: `${f.y}%`,
              width: f.size,
              height: f.size,
              background: t.firefly,
              boxShadow: `0 0 ${f.size * 2.5}px ${f.size * 0.8}px ${t.fireflyGlow}`,
              '--ff-time': `${f.time}s`,
              '--ff-delay': `${f.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
