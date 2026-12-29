// ─────────────────────────────────────────────────────────────
//  Scene 3, Reader upgrade: product review summarization.
//  Jarvis tumbles in → a storm of review snippets swirls round him
//  (made up, labelled "Illustrative example") → his lantern pulls
//  them in and glows brighter → one summary sentence comes out →
//  a field of dots appears and only a tiny share lights up: the
//  real 294,912 of 60.8M trained parameters → he flies off the top.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import gsap from 'gsap'
import { applyLight, applyPose, followThroughTo, lightTo, poseTo, rigJarvis, tiltOnFeet } from '../../../components/jarvis/animate'
import { POSES, type Pose } from '../../../components/jarvis/poses'
import { CX, SECONDARY_PARTS } from '../../../components/jarvis/rig'
import { resume, type Project } from '../../../data/resume'
import { projectArt as a } from '../../../data/theme'
import type { SceneBuildArgs } from '../../Scene'
import { bubbleIn, sceneKit } from '../anim'
import { ArtJarvis, ProjectScene } from '../ProjectScene'

const text = resume.scenes.reader
const { standing, flying } = POSES

/** Pulling the reviews in: arms wide, chin up, mouth open. */
const absorbing: Pose = {
  ...standing,
  parts: {
    ...standing.parts,
    head: { rotation: -8 },
    'arm-left': { rotation: 70 },
    'arm-right': { rotation: -70 },
    'hand-left': { rotation: -20 },
    'hand-right': { rotation: 20 },
    'pupil-left': { y: -3 },
    'pupil-right': { y: -3 },
    mouth: { scaleX: 0.7, scaleY: -0.9 },
    'wing-upper-left': { rotation: 30 },
    'wing-upper-right': { rotation: -30 },
  },
}

/** Pleased with the result: looking up at the dots. */
const pleased: Pose = {
  ...standing,
  parts: { ...standing.parts, head: { rotation: -5 }, 'pupil-left': { y: -3 }, 'pupil-right': { y: -3 }, mouth: { scale: 1.25 } },
}

// Where each snippet sits (centre, % of the art box) and its tilt. Phones show the first five.
const SNIPPET_SPOTS = [
  [27, 11, -6],
  [72, 9, 5],
  [50, 21, -3],
  [25, 32, 4],
  [74, 30, -5],
  [44, 42, 6],
  [76, 46, -4],
  [24, 52, -3],
  [55, 57, 3],
  [82, 62, -6],
] as const

// The dot fields: one SVG <pattern> each (no DOM node per dot), plus the lit dots.
// 2,000 dots × ≈30,400 = 60.8M; 10 lit ≈ 304,000 ≈ 294,912 (0.49% of 2,000 = 9.8).
// 1,000 dots × ≈60,800 = 60.8M; 5 lit ≈ 304,000 (0.49% of 1,000 = 4.9).
const FIELDS = {
  many: { cols: 100, rows: 20, lit: [[7, 3], [18, 12], [29, 6], [41, 15], [50, 9], [58, 2], [66, 13], [77, 7], [85, 16], [94, 4]] },
  few: { cols: 50, rows: 20, lit: [[6, 4], [17, 13], [26, 7], [36, 15], [45, 5]] },
} as const

function DotField({ kind }: { kind: keyof typeof FIELDS }) {
  const f = FIELDS[kind]
  const id = `reader-dots-${kind}`
  return (
    <div data-anim="dot-field" className={kind === 'many' ? 'hidden lg:block' : 'lg:hidden'}>
      <svg viewBox={`0 0 ${f.cols} ${f.rows}`} className="block h-auto w-full">
        <defs>
          <pattern id={id} width={1} height={1} patternUnits="userSpaceOnUse">
            <circle cx={0.5} cy={0.5} r={0.27} fill={a.dot} />
          </pattern>
        </defs>
        <rect width={f.cols} height={f.rows} fill={`url(#${id})`} />
        {f.lit.map(([c, r]) => (
          <g key={`${c}-${r}`} data-anim="lit-dot">
            <circle cx={c + 0.5} cy={r + 0.5} r={1.3} fill={a.dotGlow} opacity={0.45} />
            <circle cx={c + 0.5} cy={r + 0.5} r={0.45} fill={a.dotLit} />
          </g>
        ))}
      </svg>
    </div>
  )
}

function ReaderArt() {
  return (
    <>
      <p
        data-anim="example-tag"
        className="absolute top-[1%] left-[2%] rounded-full border-2 border-ink bg-glow px-[1em] py-[0.2em] font-display text-[clamp(10px,2.2cqw,14px)] font-bold text-ink motion-reduce:hidden"
      >
        {text.exampleLabel}
      </p>

      {/* the review storm (made-up snippets) */}
      {text.snippets.map((snippet, i) => {
        const [x, y, tilt] = SNIPPET_SPOTS[i % SNIPPET_SPOTS.length]
        return (
          <div
            key={snippet}
            data-anim="snippet-spot"
            className={`absolute -translate-x-1/2 -translate-y-1/2 motion-reduce:hidden ${i >= 5 ? 'hidden lg:motion-safe:block' : ''}`}
            style={{ left: `${x}%`, top: `${y}%`, rotate: `${tilt}deg` }}
          >
            <p
              data-anim="snippet"
              className="w-max max-w-[36cqw] rounded-[1.4cqw] border-2 border-ink bg-paper px-[1.2cqw] py-[0.7cqw] text-[clamp(10px,2.2cqw,14px)] leading-snug font-bold text-ink shadow-[2px_2px_0_0_rgba(0,0,0,0.4)]"
            >
              “{snippet}”
            </p>
          </div>
        )
      })}

      {/* the summary that comes out (also made up) */}
      <div
        data-anim="summary"
        className="absolute top-[9%] right-[8%] left-[8%] rounded-[2cqw] border-2 border-ink bg-paper px-[2cqw] py-[1.4cqw] text-ink shadow-[3px_3px_0_0_rgba(0,0,0,0.45)] motion-reduce:hidden"
      >
        <p className="font-display text-[clamp(9px,1.9cqw,12px)] font-bold tracking-widest text-tangerine-dark uppercase">{text.summaryLabel}</p>
        <p className="mt-[0.4cqw] font-display text-[clamp(12px,2.9cqw,19px)] leading-snug font-semibold">{text.summary}</p>
      </div>

      {/* the share of parameters that was trained */}
      <div data-anim="params" className="absolute inset-x-[20%] top-[31%] lg:inset-x-[4%] lg:top-[30%]">
        <DotField kind="many" />
        <DotField kind="few" />
        <div data-anim="params-caption" className="mx-auto mt-[1.4cqw] w-max max-w-full rounded-[1.4cqw] border-2 border-white/15 bg-night px-[1.6cqw] py-[0.8cqw] text-center">
          <p className="font-display text-[clamp(11px,2.6cqw,17px)] font-bold text-white">{text.caption}</p>
          <p className="text-[clamp(9px,1.9cqw,12px)] text-white/80">
            <span className="hidden lg:inline">{text.dotNote.many}</span>
            <span className="lg:hidden">{text.dotNote.few}</span>
          </p>
        </div>
      </div>
    </>
  )
}

function buildReader(args: SceneBuildArgs, jarvis: SVGSVGElement) {
  const { tl, mode } = args
  const desktop = mode === 'desktop'
  const k = desktop ? 1 : 0.75
  const { q, qa, art, mover, box, rectBox, jarvisPoint, offTop, shown, part } = sceneKit(args, jarvis)
  const W = () => art.offsetWidth

  const { link } = args
  const at = link?.carry({ mover, jarvis })

  rigJarvis(jarvis)
  applyPose(jarvis, flying)
  applyLight(jarvis, 'normal')

  if (link?.in && at) {
    // ── wide screens: he swoops down from Trackly and lands ──
    tl.fromTo(mover, at(link.in.to), { x: 0, y: 0, scale: 1, duration: 1.1 * k, ease: 'power2.inOut' }, 0)
  } else {
    // ── he tumbles in from above ──
    tl.fromTo(mover, { y: offTop }, { y: 0, duration: 1.1 * k, ease: 'power2.in' }, 0)
    tl.fromTo(part('body'), { rotation: -360 }, { rotation: 0, duration: 1.1 * k, ease: 'power2.in' }, 0)
  }
  const LAND = 1.1 * k
  tl.to(part('body'), { y: 12, scaleX: 1.12, scaleY: 0.84, duration: 0.15, ease: 'power2.out' }, LAND)
  poseTo(tl, jarvis, standing, { duration: 0.4, ease: 'back.out(2)', position: LAND + 0.15 })
  followThroughTo(tl, jarvis, standing, SECONDARY_PARTS, { duration: 0.6, position: LAND })
  bubbleIn(tl, q('bubble'), LAND + 0.3, 1.4)

  // ── the review storm swirls in ──
  const STORM = LAND + 0.6
  const spots = shown(qa('snippet-spot'))
  const cards = spots.map((s) => q('snippet', s)!)
  tl.fromTo(q('example-tag'), { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.3 }, STORM)
  cards.forEach((card, i) => {
    const fromRight = i % 2 === 0
    tl.fromTo(
      card,
      { x: () => (fromRight ? 1 : -1) * W() * 0.7, y: () => W() * (i % 3 === 0 ? -0.15 : 0.12), rotation: fromRight ? 120 : -120, opacity: 0 },
      { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.6 * k, ease: 'power2.out' },
      STORM + 0.1 + i * 0.12 * k,
    )
    // a slow swirl while they hang there
    tl.to(card, { x: () => W() * (fromRight ? -0.02 : 0.02), y: () => W() * 0.015, rotation: fromRight ? -4 : 4, duration: 0.8, ease: 'sine.inOut' }, STORM + 0.7 + cards.length * 0.12 * k)
  })

  // ── his lantern pulls them in and blazes ──
  const ABSORB = STORM + 1.6 + cards.length * 0.12 * k
  const lantern = () => jarvisPoint(CX, 188)
  poseTo(tl, jarvis, absorbing, { duration: 0.4, ease: 'back.out(1.6)', position: ABSORB })
  lightTo(tl, jarvis, 'blazing', { duration: 0.9, position: ABSORB })
  cards.forEach((card, i) => {
    const spot = spots[i]
    tl.to(
      card,
      {
        x: () => lantern().x - rectBox(spot).x,
        y: () => lantern().y - rectBox(spot).y,
        scale: 0.08,
        rotation: i % 2 ? 200 : -200,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
      },
      ABSORB + 0.2 + i * 0.08 * k,
    )
  })

  // ── one summary sentence comes out ──
  const SUMMARY = ABSORB + 0.8 + cards.length * 0.08 * k
  const summary = q('summary')!
  lightTo(tl, jarvis, 'normal', { duration: 0.6, position: SUMMARY + 0.2 })
  poseTo(tl, jarvis, standing, { duration: 0.4, position: SUMMARY })
  tl.fromTo(
    summary,
    { x: () => lantern().x - box(summary).x, y: () => lantern().y - box(summary).y, scale: 0.08, opacity: 0 },
    { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.3)' },
    SUMMARY,
  )

  // ── the dot field: only a tiny share lights up ──
  const DOTS = SUMMARY + 0.9
  const field = shown(qa('dot-field'))[0]
  const lit = field ? qa('lit-dot', field) : []
  tl.fromTo(q('params'), { opacity: 0, y: () => W() * 0.03 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, DOTS)
  gsap.set(q('params-caption'), { opacity: 0 })
  poseTo(tl, jarvis, pleased, { duration: 0.4, position: DOTS })
  lit.forEach((dot, i) => tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.12 }, DOTS + 0.4 + i * 0.15 * k))
  const CAPTION = DOTS + 0.5 + lit.length * 0.15 * k
  tl.to(q('params-caption'), { opacity: 1, duration: 0.3 }, CAPTION)

  const EXIT = CAPTION + 0.9
  if (link?.out && at) {
    // ── wide screens: so full of reviews he wobbles, tips over and tumbles away (into Listener) ──
    const body = part('body')
    ;[-7, 9, -12].forEach((deg, i) => tl.to(body, { ...tiltOnFeet(deg), duration: 0.2, ease: 'sine.inOut' }, EXIT + i * 0.2))
    poseTo(tl, jarvis, link.out.pose, { duration: 0.3, position: EXIT + 0.6 })
    tl.to(mover, { ...at(link.out.from), duration: 0.6, ease: 'power1.in' }, EXIT + 0.9)
    tl.fromTo(body, { rotation: 0 }, { rotation: 360, duration: 0.6, ease: 'power1.in', immediateRender: false }, EXIT + 0.9)
  } else {
    // ── off he goes, up and out ──
    poseTo(tl, jarvis, flying, { duration: 0.3, position: EXIT })
    tl.to(mover, { y: offTop, x: () => W() * 0.15, duration: 0.8, ease: 'power2.in' }, EXIT + 0.1)
  }
}

export function ReaderScene({ project }: { project: Project }) {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const build = (args: SceneBuildArgs) => {
    if (jarvisRef.current) buildReader(args, jarvisRef.current)
  }
  // Reduced motion: the lit dot field and its caption; Jarvis standing, pleased.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, pleased)
    applyLight(jarvisRef.current, 'normal')
  }
  return (
    <ProjectScene
      project={project}
      scroll={{ desktop: 0.5, mobile: 0.25 }}
      build={build}
      reduced={reduced}
      links={{ in: 'trackly>summarization', out: 'summarization>speech-emotion' }}
    >
      <ReaderArt />
      <ArtJarvis className="top-[70%] left-[38%] h-[26%] lg:top-[62%] lg:left-[33.2%] lg:h-[36%]" jarvisRef={jarvisRef} bubble={text.bubble} />
    </ProjectScene>
  )
}
