// ─────────────────────────────────────────────────────────────
//  Links: how Jarvis gets from one scene to the next (wide screens).
//
//  Between two pinned scenes there is one screen-height of scroll
//  where the first scene slides up and the next one slides in. Both
//  scenes keep animating through it: each one moves ITS Jarvis along
//  the same path on the screen, at the same size, in the same pose.
//  Each scene clips its own Jarvis at its edges, so as the boundary
//  slides up past him, the top half shows one copy and the bottom
//  half the other. They line up exactly, so he just keeps flying:
//  no fade, no pop.
//
//  A leg is written in screen terms:
//    x  his feet, as a fraction of the screen width
//    y  his feet, as a fraction of the screen height
//    h  the height of his drawing, as a fraction of the screen height
//  `from` is where the first scene leaves him, `to` is where the next
//  one picks him up. Each scene must end (or start) exactly there,
//  in the leg's pose and light.
//
//  Paths are chosen so they never cross a panel: below `from` in the
//  first scene and above `to` in the next one, his column is clear
//  (or only holds art, or panels that aren't shown yet).
// ─────────────────────────────────────────────────────────────

import gsap from 'gsap'
import { partState } from '../components/jarvis/animate'
import { POSES, type Pose } from '../components/jarvis/poses'
import type { LightLevel } from '../components/jarvis/lights'
import { GROUND, VIEW } from '../components/jarvis/rig'

/** How far down his drawing his feet are (0 = top, 1 = bottom). */
export const FEET = (GROUND - VIEW.y) / VIEW.h

export type Spot = { x: number; y: number; h: number }

export type Leg = {
  from: Spot
  to: Spot
  /** Bend the path towards this point ([x, y], screen fractions). */
  via?: readonly [number, number]
  /** Somersaults on the way, in degrees (a multiple of 360). */
  spin?: number
  /** Leaning into the flight, in degrees, strongest halfway. */
  lean?: number
  /** Side-to-side zigzag: [size as a fraction of the screen width, number of swings]. */
  wiggle?: readonly [number, number]
  pose: Pose
  light: LightLevel
}

/** Tumbling through the air: arms up, wings out, a worried frown. */
export const tumbling: Pose = {
  ...POSES.standing,
  label: 'Tumbling',
  note: 'Falling, arms and wings out.',
  parts: {
    'arm-left': { rotation: 150 },
    'arm-right': { rotation: -150 },
    'hand-left': { rotation: -20 },
    'hand-right': { rotation: 20 },
    'wing-upper-left': { rotation: 60 },
    'wing-lower-left': { rotation: 30 },
    'wing-upper-right': { rotation: -60 },
    'wing-lower-right': { rotation: -30 },
    'leg-left': { rotation: 18 },
    'leg-right': { rotation: -18 },
    'antenna-left': { rotation: 25 },
    'antenna-right': { rotation: -25 },
    'eye-left': { scale: 1.15 },
    'eye-right': { scale: 1.15 },
    'pupil-left': { y: -3 },
    'pupil-right': { y: -3 },
    mouth: { scaleX: 0.6, scaleY: -0.8 }, // the smile, flipped
    shadow: { scale: 0.3, opacity: 0 },
  },
}

const flying = POSES.flying

/** Named "<scene id>><scene id>", in page order. */
export const LEGS = {
  // out of the workshop window, a loop over the rooftops, into Trackly from the top
  'top>trackly': { from: { x: 0.72, y: 0.22, h: 0.3 }, to: { x: 0.8, y: 0.3, h: 0.25 }, via: [0.92, 0.1], lean: 10, pose: flying, light: 'normal' },
  // off the end of the deploy line, swooping up into Reader
  'trackly>summarization': { from: { x: 0.88, y: 0.6, h: 0.2 }, to: { x: 0.86, y: 0.3, h: 0.22 }, via: [0.97, 0.5], lean: -8, pose: flying, light: 'normal' },
  // too full of reviews: he tips over and tumbles down into Listener
  'summarization>speech-emotion': { from: { x: 0.74, y: 0.93, h: 0.26 }, to: { x: 0.6, y: 0.5, h: 0.28 }, via: [0.84, 0.8], spin: 720, pose: tumbling, light: 'normal' },
  // a hop off the listening spot and a fall into the storm (the start of Giant mode)
  'speech-emotion>skills': { from: { x: 0.56, y: 0.42, h: 0.3 }, to: { x: 0.66, y: 0.3, h: 0.28 }, via: [0.66, 0.42], spin: 360, pose: tumbling, light: 'normal' },
  // still dizzy: he takes off and zigzags into the dark field
  'skills>education': { from: { x: 0.79, y: 0.86, h: 0.24 }, to: { x: 0.5, y: 0.9, h: 0.18 }, via: [0.72, 0.95], wiggle: [0.04, 3], lean: -10, pose: flying, light: 'normal' },
  // past the last certificate, low along the grass, to the edge of the next stage
  'education>fun': { from: { x: 0.56, y: 0.9, h: 0.18 }, to: { x: 0.86, y: 0.86, h: 0.2 }, via: [0.72, 0.98], lean: 12, pose: flying, light: 'normal' },
  // up and away, towards the sunrise
  'fun>contact': { from: { x: 0.86, y: 0.72, h: 0.2 }, to: { x: 0.8, y: 0.22, h: 0.17 }, via: [0.95, 0.45], lean: -8, pose: flying, light: 'normal' },
} satisfies Record<string, Leg>

export type LegName = keyof typeof LEGS

/** Where he is on a leg at progress u (0 → 1), in screen fractions, with his body's rotation. */
export function legPoint(leg: Leg, u: number) {
  const [vx, vy] = leg.via ?? [(leg.from.x + leg.to.x) / 2, (leg.from.y + leg.to.y) / 2]
  const a = (1 - u) * (1 - u)
  const b = 2 * u * (1 - u)
  const c = u * u
  let x = a * leg.from.x + b * vx + c * leg.to.x
  const y = a * leg.from.y + b * vy + c * leg.to.y
  if (leg.wiggle) x += leg.wiggle[0] * Math.sin(leg.wiggle[1] * Math.PI * u)
  const h = leg.from.h + (leg.to.h - leg.from.h) * u
  const base = leg.pose.parts.body?.rotation ?? 0
  const rotation = base + (leg.spin ?? 0) * (u - 1) + (leg.lean ?? 0) * Math.sin(Math.PI * u)
  return { x, y, h, rotation }
}

/** The element that carries Jarvis in a scene, and his drawing. */
export type Traveller = {
  mover: HTMLElement
  jarvis: SVGSVGElement
  /** Where his feet are in the mover box (0 = top, 1 = bottom). Default: FEET. */
  feet?: number
}

/** Where an element sits inside `ancestor`, from layout (ignores transforms). */
function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let left = 0
  let top = 0
  let node: HTMLElement | null = el
  while (node && node !== ancestor) {
    left += node.offsetLeft
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { left, top }
}

/**
 * Returns `place(spot, stageTop)`: the mover's x / y / scale that put his
 * feet at a spot on the screen while the stage's top edge is `stageTop`
 * pixels from the top of the screen (0 while pinned).
 */
export function placer(stage: HTMLElement, t: Traveller) {
  const feet = t.feet ?? FEET
  gsap.set(t.mover, { transformOrigin: `50% ${feet * 100}%` })
  return (spot: Spot, stageTop = 0) => {
    // layout offsets, plus any xPercent / yPercent the scene gave the mover
    const o = offsetWithin(t.mover, stage)
    const w = t.mover.offsetWidth
    const h = t.mover.offsetHeight
    const homeX = o.left + w / 2 + (Number(gsap.getProperty(t.mover, 'xPercent')) / 100) * w
    const homeY = o.top + h * feet + (Number(gsap.getProperty(t.mover, 'yPercent')) / 100) * h
    return {
      x: spot.x * stage.clientWidth - homeX,
      y: spot.y * window.innerHeight - stageTop - homeY,
      scale: (spot.h * window.innerHeight) / h,
    }
  }
}

/**
 * Adds one leg to a scene's timeline: `side` "out" while the scene slides
 * up and away, "in" while it slides in from below.
 */
export function addLeg(
  tl: gsap.core.Timeline,
  stage: HTMLElement,
  t: Traveller,
  leg: Leg,
  side: 'in' | 'out',
  position: number,
  duration: number,
) {
  const place = placer(stage, t)
  const body = partState(t.jarvis, 'body')
  const proxy = { u: 0 }
  const draw = () => {
    const u = proxy.u
    const p = legPoint(leg, u)
    // the stage moves one screen height over the leg
    const stageTop = side === 'out' ? -u * window.innerHeight : (1 - u) * window.innerHeight
    gsap.set(t.mover, place(p, stageTop))
    if (body) body.rotation = p.rotation
  }
  tl.fromTo(proxy, { u: 0 }, { u: 1, duration, ease: 'none', immediateRender: false, onUpdate: draw }, position)
}
