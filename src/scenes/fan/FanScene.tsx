// ─────────────────────────────────────────────────────────────
//  Scene 7, "When I'm not coding": three picks, ranked.
//  TEXT ONLY: no characters, logos, posters, costumes, quotes,
//  music, film colour schemes or film-style fonts. Our own palette.
//
//  The cards slam down one by one, 3 → 2 → 1, so number 1 lands
//  last, with a light screen shake (that one only, never with
//  reduced motion). Jarvis watches from a ledge at the edge, as an
//  excited audience; nothing in his hands or around him.
//
//  Layouts:
//    wide: pinned screen. A podium of cards (2, 1, 3), Jarvis on the
//      right. He arrives from the trail and leaves for the sunrise.
//    other screens with motion: no pin. A countdown list (3, 2, 1);
//      each card slams down as it scrolls in; Jarvis below the list.
//    reduced motion: the same list, still; Jarvis sitting.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import gsap from 'gsap'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Jarvis } from '../../components/jarvis/Jarvis'
import { applyLight, applyPose, followThroughTo, lightTo, partState, poseTo, rigJarvis } from '../../components/jarvis/animate'
import { POSES, type Pose } from '../../components/jarvis/poses'
import { SECONDARY_PARTS } from '../../components/jarvis/rig'
import { resume } from '../../data/resume'
import { fanArt } from '../../data/theme'
import { PickCard } from '../../sections/Marvel'
import { bubbleIn } from '../projects/anim'
import { Bubble, HeadingPill } from '../HeadingPill'
import { FEET, type LegName } from '../links'
import { Scene, WIDE_QUERY, offsetIn, type SceneBuildArgs } from '../Scene'
import { Fireflies } from '../trail/TrailArt'

const text = resume.scenes.marvel
const { flying, sitting } = POSES

/** Cheering from his seat: both arms up, big grin. */
const cheering: Pose = {
  ...sitting,
  parts: { ...sitting.parts, head: { rotation: -4 }, 'arm-left': { rotation: 150 }, 'arm-right': { rotation: -150 }, mouth: { scale: 1.45 } },
}

// Where each rank sits: a countdown on small screens (3, 2, 1), a podium on wide ones (2, 1, 3).
const ORDER: Record<number, string> = {
  1: 'order-3 wide:order-2',
  2: 'order-2 wide:order-1',
  3: 'order-1 wide:order-3',
}
const SLAM_ORDER = [3, 2, 1]
const TILT: Record<number, number> = { 1: -2, 2: 3, 3: -4 }

function buildFan(args: SceneBuildArgs, jarvis: SVGSVGElement) {
  const { stage, tl, mode, link } = args
  const wide = mode === 'desktop'
  const q = (name: string) => stage.querySelector<HTMLElement>(`[data-anim="${name}"]`)!
  const card = (rank: number) => stage.querySelector<HTMLElement>(`[data-anim="card"][data-rank="${rank}"]`)!
  const mover = q('mover')
  const shakeLayer = q('shake')
  const body = partState(jarvis, 'body')!
  const at = link?.carry({ mover, jarvis })

  rigJarvis(jarvis)
  applyPose(jarvis, flying)
  applyLight(jarvis, 'normal')
  gsap.set(mover, { transformOrigin: `50% ${FEET * 100}%` })

  // a short, real-time shake (only on the way down, never on the way back up)
  let shakeTl: gsap.core.Timeline | null = null
  const shake = (st: ScrollTrigger | undefined) => {
    if (!st || st.direction !== 1) return
    shakeTl?.kill()
    const a = wide ? 4 : 3 // pixels
    shakeTl = gsap
      .timeline({ defaults: { duration: 0.05, ease: 'none' } })
      .to(shakeLayer, { x: a, y: -a * 0.5 })
      .to(shakeLayer, { x: -a, y: a * 0.4 })
      .to(shakeLayer, { x: a * 0.5, y: a * 0.3 })
      .to(shakeLayer, { x: 0, y: 0, duration: 0.07 })
  }

  // a card slams down onto the table
  const slam = (t: gsap.core.Timeline, rank: number, time: number) => {
    const c = card(rank)
    t.fromTo(c, { opacity: 0, y: -70, scale: 1.25, rotation: TILT[rank] * 3 }, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.3, ease: 'power4.in' }, time)
    t.to(c, { scaleY: 0.94, scaleX: 1.03, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.out' }, time + 0.3)
  }

  // ── he arrives and sits down at the edge to watch ──
  // (phones: no pin; the timeline runs while the section crosses the screen, and
  // his seat is below the cards, so he arrives later and leaves before it scrolls away)
  const ARRIVE = wide ? 0 : 4
  const off = () => ({ x: stage.clientWidth * 0.4, y: -window.innerHeight * 0.6 })
  tl.fromTo(
    mover,
    link?.in && at ? at(link.in.to) : { x: () => off().x, y: () => off().y, scale: 1 },
    { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'power2.out', immediateRender: true },
    ARRIVE,
  )
  poseTo(tl, jarvis, sitting, { duration: 0.4, ease: 'back.out(1.6)', position: ARRIVE + 0.6 })
  followThroughTo(tl, jarvis, sitting, SECONDARY_PARTS, { duration: 0.6, position: ARRIVE + 0.6 })

  let END: number
  if (wide) {
    // ── 3, 2, 1: each lands with a bounce from him; number 1 shakes the screen ──
    SLAM_ORDER.forEach((rank, i) => {
      const t = 1.3 + i * 0.9
      slam(tl, rank, t)
      tl.to(body, { y: '-=14', duration: 0.1, yoyo: true, repeat: 1, ease: 'power1.out' }, t + 0.3)
      if (rank === 1) {
        tl.call(() => shake(tl.scrollTrigger), undefined, t + 0.3)
        poseTo(tl, jarvis, cheering, { duration: 0.3, ease: 'back.out(2)', position: t + 0.35 })
        lightTo(tl, jarvis, 'blazing', { duration: 0.2, position: t + 0.35 })
        bubbleIn(tl, q('bubble'), t + 0.5, 1.4)
        lightTo(tl, jarvis, 'normal', { duration: 0.4, position: t + 1.5 })
        poseTo(tl, jarvis, sitting, { duration: 0.4, position: t + 1.5 })
      }
    })
    END = 1.3 + 2 * 0.9 + 2.2
  } else {
    // ── phones: each card slams down as it scrolls in ──
    SLAM_ORDER.forEach((rank) => {
      const t = gsap.timeline({ scrollTrigger: { trigger: card(rank).parentElement, start: 'top 88%', end: 'top 62%', scrub: 0.5 } })
      slam(t, rank, 0)
      if (rank === 1) {
        t.call(() => shake(t.scrollTrigger), undefined, 0.3)
        lightTo(t, jarvis, 'blazing', { duration: 0.1, position: 0.3 })
        lightTo(t, jarvis, 'normal', { duration: 0.2, position: 0.45 })
      }
    })
    bubbleIn(tl, q('bubble'), ARRIVE + 1.2, 1.2)
    END = 8
  }

  // ── off he goes: up, towards the sunrise ──
  poseTo(tl, jarvis, flying, { duration: 0.35, position: END })
  followThroughTo(tl, jarvis, flying, SECONDARY_PARTS, { duration: 0.5, position: END })
  if (link?.out && at) tl.to(mover, { ...at(link.out.from), duration: 0.7, ease: 'power2.out' }, END + 0.15)
  else tl.to(mover, { x: () => off().x, y: () => -(offsetIn(mover, stage).top + mover.offsetHeight + 40), duration: 0.7, ease: 'power2.in' }, END + 0.15)
  if (!wide) tl.to({}, { duration: 10 - tl.duration() })

  return () => {
    shakeTl?.kill()
    gsap.set(shakeLayer, { clearProps: 'transform' })
  }
}

/** The ledge he sits on (decorative). */
function Ledge({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 40" preserveAspectRatio="none" className={`absolute ${className}`} aria-hidden="true">
      <path d="M6 6Q100 -2 194 6L186 26Q150 40 100 36T14 26Z" fill={fanArt.ledge} />
      <path d="M6 6Q100 -2 194 6" fill="none" stroke={fanArt.ledgeTop} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function FanScene({ links }: { links?: { in?: LegName | null; out?: LegName | null } }) {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const { heading, picks } = resume.marvel
  const build = (args: SceneBuildArgs) => (jarvisRef.current ? buildFan(args, jarvisRef.current) : undefined)
  // Reduced motion: the three cards, Jarvis sitting at the edge.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, sitting)
    applyLight(jarvisRef.current, 'normal')
  }

  return (
    <Scene
      id="fun"
      labelledBy="fun-title"
      sky="trail"
      desktopQuery={WIDE_QUERY}
      scroll={{ desktop: 0.5, mobile: 0 }}
      build={build}
      reduced={reduced}
      links={links}
    >
      <div data-anim="shake" className="[--edge:max(2rem,calc(50%-36rem))] wide:absolute wide:inset-0">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Fireflies />
        </div>

        <div className="relative z-30 flex justify-center px-4 pt-[4.5rem] motion-reduce:pt-16 wide:absolute wide:top-[4.5rem] wide:left-(--edge) wide:max-w-[min(44rem,58vw)] wide:justify-start wide:p-0">
          <HeadingPill id="fun-title" kicker={text.kicker}>
            {heading}
          </HeadingPill>
        </div>

        {/* the cards: real text, on solid panels */}
        <ol className="relative z-20 mx-auto grid max-w-3xl gap-4 px-4 pt-6 wide:absolute wide:right-[26%] wide:bottom-[9%] wide:left-(--edge) wide:mx-0 wide:max-w-none wide:grid-cols-3 wide:items-end wide:gap-5 wide:p-0">
          {[...picks]
            .sort((a, b) => a.rank - b.rank)
            .map((p) => (
              <li key={p.rank} className={ORDER[p.rank] ?? ''}>
                <div data-anim="card" data-rank={p.rank} className={p.rank === 1 ? 'wide:mb-12' : ''}>
                  <PickCard pick={p} />
                </div>
              </li>
            ))}
        </ol>

        {/* Jarvis's seat at the edge */}
        <div aria-hidden="true" className="pointer-events-none relative h-[30svh] min-h-44 motion-reduce:h-52 wide:absolute wide:inset-0 wide:h-auto">
          <Ledge className="right-[3%] bottom-[2%] h-[16%] w-[46%] max-w-64 wide:right-auto wide:bottom-auto wide:left-[calc(86%-13svh)] wide:top-[87svh] wide:h-[6svh] wide:w-[26svh] wide:max-w-none" />
          <div
            data-anim="mover"
            className="absolute right-[8%] bottom-[8%] aspect-[280/300] h-[78%] wide:right-auto wide:bottom-auto wide:left-[calc(86%-9.33svh)] wide:top-[calc(88svh-19.33svh)] wide:h-[20svh]"
          >
            <Jarvis ref={jarvisRef} pose="sitting" light="normal" className="h-full w-full overflow-visible" />
            <Bubble text={text.bubble} />
          </div>
        </div>
      </div>
    </Scene>
  )
}
