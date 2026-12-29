// ─────────────────────────────────────────────────────────────
//  Scene 4, Listener upgrade: speech emotion recognition.
//  Jarvis flies in → his antennae grow (listening) and catch a sound
//  wave → it splits into seven coloured shapes, one per TESS emotion,
//  and his light takes on each colour in turn → a counter climbs to
//  the real 92.68% test accuracy → he flies off to the right.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import gsap from 'gsap'
import { applyLight, applyPose, followThroughTo, lightTo, poseTo, rigJarvis } from '../../../components/jarvis/animate'
import { POSES, type Pose } from '../../../components/jarvis/poses'
import { SECONDARY_PARTS, mirrorX } from '../../../components/jarvis/rig'
import { resume, type Project } from '../../../data/resume'
import { emotionColors, projectArt as a } from '../../../data/theme'
import type { SceneBuildArgs } from '../../Scene'
import { bubbleIn, sceneKit } from '../anim'
import { ArtJarvis, ProjectScene } from '../ProjectScene'

const text = resume.scenes.listener
const EMOTIONS = Object.entries(emotionColors) // angry, disgust, fear, happy, neutral, pleasant surprise, sad
const TINTS = EMOTIONS.map(([, col]) => col)
const { standing, flying, listening } = POSES
const formatPercent = (v: number) => `${v.toFixed(2)}%`

/** Delighted at the end: chin up, big smile, antennae still out. */
const delighted: Pose = {
  ...listening,
  parts: { ...listening.parts, 'arm-left': { rotation: 30 }, 'hand-left': {}, head: { rotation: -4 }, mouth: { scale: 1.3 }, 'pupil-left': {}, 'pupil-right': {} },
}

// one simple shape per emotion (24×24), drawn in that emotion's colour
const SHAPES: Record<string, string> = {
  angry: 'M12 1L14.6 8.2 22 6 17.6 12 22 18 14.6 15.8 12 23 9.4 15.8 2 18 6.4 12 2 6 9.4 8.2Z',
  disgust: 'M12 2L20.7 7V17L12 22 3.3 17V7Z',
  fear: 'M12 3L22 21H2Z',
  happy: 'M12 3A9 9 0 1 1 11.99 3Z',
  neutral: 'M4 4H20V20H4Z',
  'pleasant surprise': 'M12 2L14.9 8.9 22.4 9.6 16.7 14.5 18.4 21.8 12 18 5.6 21.8 7.3 14.5 1.6 9.6 9.1 8.9Z',
  sad: 'M12 2C12 2 5 10.5 5 15A7 7 0 0 0 19 15C19 10.5 12 2 12 2Z',
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function ListenerArt() {
  return (
    <>
      {/* the sound wave (placed and moved by the timeline) */}
      <div data-anim="wave" className="absolute top-0 left-0 h-[10%] w-[58%] motion-reduce:hidden">
        <svg viewBox="0 0 240 40" preserveAspectRatio="none" className="h-full w-full overflow-visible">
          <path d="M0 20Q10 4 20 20T40 20T60 20T80 20T100 20T120 20T140 20T160 20T180 20T200 20T220 20T240 20" fill="none" stroke={a.wave} strokeOpacity={0.35} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d="M0 20Q10 4 20 20T40 20T60 20T80 20T100 20T120 20T140 20T160 20T180 20T200 20T220 20T240 20" fill="none" stroke={a.wave} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      {/* the seven emotions: a list on large screens, a wrapped row on small ones */}
      <ul className="absolute inset-x-[3%] top-[2%] flex flex-wrap justify-center gap-[1.6cqw] lg:inset-x-auto lg:top-[3%] lg:right-[3%] lg:w-[50%] lg:flex-col lg:flex-nowrap lg:items-start lg:gap-[1.3cqw]">
        {EMOTIONS.map(([name, col]) => (
          <li
            key={name}
            data-anim="emotion"
            className="flex items-center gap-[1.2cqw] rounded-full border-2 bg-night px-[1.8cqw] py-[0.7cqw] font-display text-[clamp(11px,2.6cqw,17px)] font-bold text-white lg:py-[0.9cqw]"
            style={{ borderColor: col }}
          >
            <svg viewBox="0 0 24 24" className="size-[1.25em] shrink-0">
              <path d={SHAPES[name]} fill={col} />
            </svg>
            {capitalise(name)}
          </li>
        ))}
      </ul>
    </>
  )
}

/** The accuracy counter: real text. The animated number is hidden from screen readers; they always get the final value. */
function Counter() {
  return (
    <p
      data-anim="counter"
      className="absolute inset-x-[3%] bottom-[2%] flex items-baseline justify-center gap-[1.4cqw] rounded-[2cqw] border-2 border-ink bg-paper px-[2cqw] py-[1cqw] text-ink shadow-[3px_3px_0_0_rgba(0,0,0,0.45)]"
    >
      <span data-anim="counter-value" aria-hidden="true" className="font-display text-[clamp(22px,6cqw,40px)] leading-none font-bold tabular-nums">
        {formatPercent(text.accuracy)}
      </span>
      <span aria-hidden="true" className="font-display text-[clamp(12px,2.8cqw,18px)] font-semibold">
        {text.accuracyLabel}
      </span>
      <span className="sr-only">
        {formatPercent(text.accuracy)} {text.accuracyLabel}
      </span>
    </p>
  )
}

// the tip of his right antenna, extended (listening pose), in his drawing's units
const ANTENNA_TIP = [mirrorX(110), 0] as const

function buildListener(args: SceneBuildArgs, jarvis: SVGSVGElement) {
  const { tl, mode } = args
  const desktop = mode === 'desktop'
  const k = desktop ? 1 : 0.75
  const { q, qa, art, mover, box, jarvisPoint, offTop, offRight, part } = sceneKit(args, jarvis)
  const W = () => art.offsetWidth

  const { link } = args
  const at = link?.carry({ mover, jarvis })

  rigJarvis(jarvis)
  applyPose(jarvis, link?.in ? link.in.pose : flying)
  applyLight(jarvis, 'normal')

  if (link?.in && at) {
    // ── wide screens: still tumbling from Reader, he rights himself and lands ──
    tl.fromTo(mover, at(link.in.to), { x: 0, y: 0, scale: 1, duration: 1.1 * k, ease: 'power2.in' }, 0)
    tl.fromTo(part('body'), { rotation: -360 }, { rotation: 0, duration: 1.1 * k, ease: 'power1.out' }, 0)
  } else {
    // ── he flies in from above ──
    tl.fromTo(mover, { x: () => W() * 0.2, y: offTop }, { x: 0, y: 0, duration: 1.1 * k, ease: 'power2.out' }, 0)
  }
  const LAND = 1.1 * k
  poseTo(tl, jarvis, standing, { duration: 0.4, ease: 'back.out(2)', position: LAND })
  followThroughTo(tl, jarvis, standing, SECONDARY_PARTS, { duration: 0.6, position: LAND })

  // ── upgrade: antennae grow; he listens ──
  const LISTEN = LAND + 0.5
  poseTo(tl, jarvis, listening, { duration: 0.5, ease: 'back.out(1.8)', position: LISTEN })
  followThroughTo(tl, jarvis, listening, SECONDARY_PARTS, { duration: 0.8, position: LISTEN })
  bubbleIn(tl, q('bubble'), LISTEN + 0.3, 1.3, 'right')

  // ── a sound wave rolls in from the right and is caught by his antenna ──
  const wave = q('wave')!
  const tip = () => jarvisPoint(ANTENNA_TIP[0], ANTENNA_TIP[1])
  const waveY = () => tip().y - wave.offsetHeight / 2
  gsap.set(wave, { transformOrigin: '0% 50%' })
  const WAVE = LISTEN + 0.6
  tl.fromTo(wave, { x: () => W() + 10, y: waveY, opacity: 1, scaleX: 1 }, { x: () => tip().x, y: waveY, duration: 1.1 * k, ease: 'power1.out' }, WAVE)
  const CAUGHT = WAVE + 1.1 * k
  tl.to(part('antenna-right-tip'), { rotation: -14, duration: 0.1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, CAUGHT)
  tl.to(part('antenna-left-tip'), { rotation: 14, duration: 0.1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, CAUGHT)

  // ── it splits into seven emotions; his light takes on each colour ──
  const SPLIT = CAUGHT + 0.3
  tl.to(wave, { scaleX: 0, opacity: 0, duration: 0.5, ease: 'power2.in' }, SPLIT)
  const pills = qa('emotion')
  const tintGlass = (i: number) => jarvis.querySelector(`[data-tint="${i}"]`)
  const tintHalo = (i: number) => jarvis.querySelector(`[data-tint-halo="${i}"]`)
  gsap.set([...TINTS.map((_, i) => tintGlass(i)), ...TINTS.map((_, i) => tintHalo(i))], { opacity: 0 })
  const step = 0.5 * k
  pills.forEach((pill, i) => {
    const at = SPLIT + 0.2 + i * step
    tl.fromTo(
      pill,
      { x: () => tip().x - box(pill).x, y: () => tip().y - box(pill).y, scale: 0.2, opacity: 0 },
      { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' },
      at,
    )
    if (i > 0) tl.to([tintGlass(i - 1), tintHalo(i - 1)], { opacity: 0, duration: 0.2 }, at + 0.15)
    tl.to(tintGlass(i), { opacity: 0.9, duration: 0.2 }, at + 0.15)
    tl.to(tintHalo(i), { opacity: 1, duration: 0.2 }, at + 0.15)
  })

  // ── the accuracy counter climbs with the scroll (and back down) ──
  const counter = q('counter')!
  const value = q('counter-value')!
  const count = { v: 0 }
  value.textContent = formatPercent(0)
  tl.fromTo(counter, { opacity: 0, y: () => W() * 0.03 }, { opacity: 1, y: 0, duration: 0.3 }, SPLIT)
  const COUNT_END = SPLIT + 0.2 + pills.length * step
  tl.fromTo(
    count,
    { v: 0 },
    { v: text.accuracy, duration: COUNT_END - SPLIT - 0.2, ease: 'power1.inOut', onUpdate: () => (value.textContent = formatPercent(count.v)) },
    SPLIT + 0.2,
  )

  // ── back to his own warm light, delighted; then off to the right ──
  const AFTER = COUNT_END + 0.2
  tl.to([tintGlass(TINTS.length - 1), tintHalo(TINTS.length - 1)], { opacity: 0, duration: 0.4 }, AFTER)
  lightTo(tl, jarvis, 'blazing', { duration: 0.3, position: AFTER })
  lightTo(tl, jarvis, 'normal', { duration: 0.4, position: AFTER + 0.3 })
  poseTo(tl, jarvis, delighted, { duration: 0.4, ease: 'back.out(2)', position: AFTER })
  const EXIT = AFTER + 1
  if (link?.out && at) {
    // wide screens: a happy hop straight up… and he falls on, into the storm (Giant mode)
    poseTo(tl, jarvis, link.out.pose, { duration: 0.3, position: EXIT })
    tl.to(mover, { ...at(link.out.from), duration: 0.7, ease: 'power2.out' }, EXIT)
  } else {
    poseTo(tl, jarvis, flying, { duration: 0.3, position: EXIT })
    tl.to(mover, { x: offRight, y: () => -W() * 0.3, duration: 0.8, ease: 'power2.in' }, EXIT + 0.1)
  }

  // put the final value back when this layout is undone
  return () => {
    value.textContent = formatPercent(text.accuracy)
  }
}

export function ListenerScene({ project }: { project: Project }) {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const build = (args: SceneBuildArgs) => (jarvisRef.current ? buildListener(args, jarvisRef.current) : undefined)
  // Reduced motion: the seven emotions and 92.68%; Jarvis standing, listening.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, listening)
    applyLight(jarvisRef.current, 'normal')
  }
  return (
    <ProjectScene
      project={project}
      scroll={{ desktop: 0.5, mobile: 0.25 }}
      build={build}
      reduced={reduced}
      overlay={<Counter />}
      links={{ in: 'summarization>speech-emotion', out: 'speech-emotion>skills' }}
    >
      <ListenerArt />
      <ArtJarvis
        className="top-[33%] left-[31.5%] h-[40%] lg:top-[22%] lg:left-[2%] lg:h-[42%]"
        jarvisRef={jarvisRef}
        bubble={text.bubble}
        bubbleSide="right"
        tints={TINTS}
      />
    </ProjectScene>
  )
}
