// ─────────────────────────────────────────────────────────────
//  Trackly scene art: four little app mock-ups that lock into one
//  "Trackly" window, and the deploy path below it. Decorative.
//  Mock-ups show shapes and obvious placeholders only, no data.
//  Colours come from `projectArt` in src/data/theme.ts.
// ─────────────────────────────────────────────────────────────

import type { ReactNode } from 'react'
import { projectArt as a, ui } from '../../../data/theme'
import { resume } from '../../../data/resume'
import { SkillIconGlyph } from '../../../sections/Skills'

const text = resume.scenes.trackly
const [mint, gold, tangerine, sky] = a.accents

/** Pomodoro: a timer ring, about two-thirds round. */
function TimerMock() {
  const r = 24
  const len = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 120 70" className="block h-auto w-full">
      <circle cx={60} cy={35} r={r} fill="none" stroke={a.cardLine} strokeWidth={7} />
      <circle cx={60} cy={35} r={r} fill="none" stroke={tangerine} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${len * 0.66} ${len}`} transform="rotate(-90 60 35)" />
      <text x={60} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill={ui.white}>25:00</text>
    </svg>
  )
}

/** Eisenhower matrix: a 2×2 grid with placeholder lines. */
function MatrixMock() {
  const cells = [
    [8, 4, mint],
    [62, 4, gold],
    [8, 37, sky],
    [62, 37, tangerine],
  ] as const
  return (
    <svg viewBox="0 0 120 70" className="block h-auto w-full">
      {cells.map(([x, y, col], i) => (
        <g key={i}>
          <rect x={x} y={y} width={50} height={29} rx={4} fill={col} opacity={0.28} stroke={col} strokeWidth={1.5} />
          <rect x={x + 6} y={y + 8} width={26} height={3.5} rx={1.75} fill={a.placeholder} />
          <rect x={x + 6} y={y + 16} width={34} height={3.5} rx={1.75} fill={a.placeholder} opacity={0.7} />
        </g>
      ))}
    </svg>
  )
}

/** Habit streaks: rows of dots, some filled. */
function StreakMock() {
  const filled = ['1111011', '1101111', '0111110']
  return (
    <svg viewBox="0 0 120 70" className="block h-auto w-full">
      {filled.map((row, r) => (
        <g key={r}>
          <rect x={6} y={12 + r * 20} width={18} height={4} rx={2} fill={a.placeholder} />
          {[...row].map((on, c) => (
            <circle key={c} cx={36 + c * 12} cy={14 + r * 20} r={4.2} fill={on === '1' ? mint : 'none'} stroke={on === '1' ? mint : a.cardLine} strokeWidth={1.6} />
          ))}
        </g>
      ))}
    </svg>
  )
}

/** Calendar: a small month grid with one day picked. */
function CalendarMock() {
  return (
    <svg viewBox="0 0 120 70" className="block h-auto w-full">
      <rect x={6} y={3} width={108} height={9} rx={3} fill={a.cardLine} />
      {Array.from({ length: 35 }, (_, i) => {
        const c = i % 7
        const r = Math.floor(i / 7)
        const picked = i === 17
        return <rect key={i} x={8 + c * 15.3} y={16 + r * 10.6} width={11} height={8} rx={2} fill={picked ? gold : a.cardLine} opacity={picked ? 1 : 0.8} />
      })}
    </svg>
  )
}

const MOCKS: ReactNode[] = [<TimerMock />, <MatrixMock />, <StreakMock />, <CalendarMock />]

/** The app window: title bar, frame and the four app panels in a 2×2 grid (2 panels on small screens). */
export function AppWindow() {
  return (
    <div data-anim="window" className="absolute top-[4%] left-[34%] w-[63%] pt-[6.5cqw]">
      <div
        data-anim="window-frame"
        className="absolute -inset-x-[1.6cqw] -top-[0.6cqw] -bottom-[1.6cqw] rounded-[2.2cqw] border-2"
        style={{ background: a.window, borderColor: a.windowEdge }}
      />
      <div
        data-anim="window-glow"
        className="absolute -inset-x-[1.6cqw] -top-[0.6cqw] -bottom-[1.6cqw] rounded-[2.2cqw] border-[0.5cqw] opacity-0"
        style={{ borderColor: a.beamCore, boxShadow: `0 0 3cqw ${a.beam}` }}
      />
      <div data-anim="window-bar" className="absolute inset-x-0 top-0 flex h-[5cqw] items-center gap-[0.9cqw] rounded-[1.2cqw] px-[1.4cqw]" style={{ background: a.windowBar }}>
        {[tangerine, gold, mint].map((col) => (
          <span key={col} className="size-[1.3cqw] rounded-full" style={{ background: col }} />
        ))}
        <span className="ml-[1cqw] font-display text-[clamp(11px,2.6cqw,17px)] font-bold text-white">{text.windowTitle}</span>
      </div>
      <div className="relative grid grid-cols-2 gap-[1.4cqw]">
        {text.apps.map((name, i) => (
          <div
            key={name}
            data-anim="app"
            className={`rounded-[1.4cqw] border-2 p-[1cqw] ${i >= 2 ? 'hidden lg:block' : ''}`}
            style={{ background: a.card, borderColor: a.cardLine }}
          >
            <p className="mb-[0.4cqw] font-display text-[clamp(9px,2cqw,13px)] font-semibold text-white/90">{name}</p>
            {MOCKS[i]}
          </div>
        ))}
      </div>
    </div>
  )
}

/** The deploy path: three nodes with their skill-chip icons, joined by a beam of light. */
export function Pipeline() {
  return (
    <div data-anim="pipeline" className="absolute inset-x-[2%] top-[69%] flex items-start justify-between">
      {/* the dim track, then the beam that lights up along it (centre of the first node to the last) */}
      <div className="absolute inset-x-[14.5cqw] top-[4.4cqw] h-[0.8cqw] rounded-full" style={{ background: a.cardLine }} />
      <div
        data-anim="beam"
        className="absolute inset-x-[14.5cqw] top-[4cqw] h-[1.6cqw] rounded-full"
        style={{ background: `linear-gradient(90deg, ${a.beamCore}, ${a.beam})`, boxShadow: `0 0 2cqw ${a.beam}` }}
      />
      {text.pipeline.map((names) => (
        <div
          key={names.join()}
          data-anim="node"
          className="relative w-[29cqw] rounded-[2cqw] border-2 px-[1.2cqw] py-[1.4cqw] text-center"
          style={{ background: a.node, borderColor: a.nodeEdge }}
        >
          {/* lit: a glowing border, faded in when Jarvis passes */}
          <div
            data-anim="node-lit"
            className="absolute -inset-[2px] rounded-[2cqw] border-[0.45cqw]"
            style={{ borderColor: a.beamCore, boxShadow: `0 0 2.4cqw ${a.beam}, inset 0 0 1.6cqw ${a.beam}` }}
          />
          <div className="relative flex justify-center gap-[1cqw] text-[clamp(16px,4cqw,26px)] text-white">
            {names.map((n) => (
              <SkillIconGlyph key={n} skill={n} />
            ))}
          </div>
          <p className="relative mt-[0.8cqw] font-display text-[clamp(9px,2.2cqw,14px)] leading-tight font-semibold text-white">
            {names.map((n, i) => (
              <span key={n} className="block">
                {n}
                {i < names.length - 1 && <span className="opacity-70"> /</span>}
              </span>
            ))}
          </p>
        </div>
      ))}
    </div>
  )
}
