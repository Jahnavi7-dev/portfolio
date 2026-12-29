// ─────────────────────────────────────────────────────────────
//  Design check page for Jarvis, at /#poses.
//  Shows every pose, every light mood, and Jarvis small and big.
// ─────────────────────────────────────────────────────────────

import { useState, type ReactNode } from 'react'
import { Jarvis } from '../components/jarvis/Jarvis'
import { LIGHT_LABELS, LIGHT_LEVELS, type LightLevel } from '../components/jarvis/lights'
import { POSE_NAMES, POSES, type PoseName } from '../components/jarvis/poses'
import { sky } from '../data/theme'

type Mood = 'per-pose' | LightLevel

function Toggle({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 rounded-full border-2 px-4 py-1.5 font-display text-sm font-semibold transition-colors sm:text-base ${
        pressed
          ? 'border-ink bg-glow text-ink shadow-[3px_3px_0_0_rgba(0,0,0,0.5)]'
          : 'border-white/30 bg-white/5 text-white hover:border-glow hover:text-glow'
      }`}
    >
      {children}
    </button>
  )
}

export default function PosePage() {
  const [mood, setMood] = useState<Mood>('per-pose')
  const [bigPose, setBigPose] = useState<PoseName>('standing')
  const lightFor = (p: PoseName): LightLevel => (mood === 'per-pose' ? POSES[p].light : mood)

  return (
    <main
      className="min-h-svh overflow-x-hidden px-4 py-8 text-white sm:px-8"
      style={{ background: `linear-gradient(180deg, ${sky.midnight[0]}, ${sky.midnight[1]})` }}
    >
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-mint">Design check</p>
            <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">Jarvis's poses</h1>
            <p className="mt-2 max-w-xl text-white/80">
              Every pose side by side, at card size, at about 120px, and big. Switch the light mood to judge how his feelings read.
            </p>
          </div>
          <a href="#top" className="font-display font-semibold text-glow underline underline-offset-4 hover:text-white">
            Back to the portfolio
          </a>
        </header>

        <div role="group" aria-labelledby="mood-label" className="mt-6 rounded-3xl border-2 border-white/15 bg-white/5 p-4">
          <p id="mood-label" className="font-display font-semibold">
            Light mood
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Toggle pressed={mood === 'per-pose'} onClick={() => setMood('per-pose')}>
              Each pose's own
            </Toggle>
            {LIGHT_LEVELS.map((l) => (
              <Toggle key={l} pressed={mood === l} onClick={() => setMood(l)}>
                {LIGHT_LABELS[l]}
              </Toggle>
            ))}
          </div>
        </div>

        <section aria-labelledby="all-poses" className="mt-10">
          <h2 id="all-poses" className="font-display text-2xl font-bold">
            All nine poses
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {POSE_NAMES.map((p, i) => (
              <li key={p} className="flex flex-col rounded-3xl border-2 border-white/15 bg-white/5 p-3">
                <Jarvis pose={p} light={lightFor(p)} className="mx-auto aspect-[280/300] w-full max-w-[260px]" />
                <div className="mt-2 rounded-2xl bg-paper px-3 py-2 text-ink">
                  <p className="font-display text-lg font-bold">
                    {i + 1}. {POSES[p].label}
                  </p>
                  <p className="text-sm text-ink-soft">{POSES[p].note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="small-check" className="mt-12">
          <h2 id="small-check" className="font-display text-2xl font-bold">
            Small size check (120px tall)
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {POSE_NAMES.map((p) => (
              <li key={p} className="rounded-2xl border-2 border-white/15 bg-white/5 p-1">
                <Jarvis pose={p} light={lightFor(p)} className="h-[120px] w-[112px]" />
                <span className="sr-only">{POSES[p].label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="big-check" className="mt-12 pb-12">
          <h2 id="big-check" className="font-display text-2xl font-bold">
            Large size check
          </h2>
          <div role="group" aria-label="Pose for the big Jarvis" className="mt-3 flex flex-wrap gap-2">
            {POSE_NAMES.map((p) => (
              <Toggle key={p} pressed={bigPose === p} onClick={() => setBigPose(p)}>
                {POSES[p].label}
              </Toggle>
            ))}
          </div>
          <div className="mt-4 flex justify-center rounded-3xl border-2 border-white/15 bg-white/5 p-2">
            <Jarvis
              pose={bigPose}
              light={lightFor(bigPose)}
              transitionDuration={0.7}
              title={`Jarvis the firefly robot, ${POSES[bigPose].label.toLowerCase()}`}
              className="aspect-[280/300] w-[min(467px,100%)]"
            />
          </div>
        </section>
      </div>
    </main>
  )
}
