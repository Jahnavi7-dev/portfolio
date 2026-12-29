// ─────────────────────────────────────────────────────────────
//  Helpers that move Jarvis's parts with GSAP.
//
//  Each part has a small state object (x, y, rotation, scaleX, scaleY,
//  opacity). GSAP tweens that object, and the object writes the part's
//  SVG transform itself, turning around the fixed joint from rig.ts.
//  So a pivot can never drift: not after a GSAP revert, a ScrollTrigger
//  refresh, or React StrictMode running effects twice.
// ─────────────────────────────────────────────────────────────

import gsap from 'gsap'
import { LIGHTS, type LightLevel } from './lights'
import { PART_DEFAULTS, POSES, type Pose, type PoseName } from './poses'
import { BODY_CHILDREN, CX, GROUND, PART_IDS, PIVOTS, SECONDARY_PARTS, type PartId, type SecondaryPart } from './rig'

type TweenOptions = { duration?: number; ease?: string }

const LIGHT_PIVOT = [CX, 188] as const // centre of the belly light
const round = (n: number) => Math.round(n * 1000) / 1000

/** The live transform of one part. Setting any value redraws the part. */
export class PartState {
  #x = 0
  #y = 0
  #rotation = 0
  #scaleX = 1
  #scaleY = 1
  #opacity = 1
  readonly el: SVGElement
  readonly px: number
  readonly py: number

  constructor(el: SVGElement, pivot: readonly [number, number]) {
    this.el = el
    this.px = pivot[0]
    this.py = pivot[1]
  }

  get x() { return this.#x }
  set x(v: number) { this.#x = v; this.draw() }
  get y() { return this.#y }
  set y(v: number) { this.#y = v; this.draw() }
  get rotation() { return this.#rotation }
  set rotation(v: number) { this.#rotation = v; this.draw() }
  get scaleX() { return this.#scaleX }
  set scaleX(v: number) { this.#scaleX = v; this.draw() }
  get scaleY() { return this.#scaleY }
  set scaleY(v: number) { this.#scaleY = v; this.draw() }
  /** Sets scaleX and scaleY together. */
  get scale() { return this.#scaleX }
  set scale(v: number) { this.#scaleX = v; this.#scaleY = v; this.draw() }
  get opacity() { return this.#opacity }
  set opacity(v: number) {
    this.#opacity = v
    this.el.style.opacity = v === 1 ? '' : String(round(v))
  }

  /** Back to neutral. */
  reset() {
    this.#x = this.#y = this.#rotation = 0
    this.#scaleX = this.#scaleY = 1
    this.opacity = 1
    this.draw()
  }

  // scale and rotate around the joint, then move
  private draw() {
    const { px, py } = this
    this.el.setAttribute(
      'transform',
      `translate(${round(this.#x + px)} ${round(this.#y + py)}) rotate(${round(this.#rotation)}) scale(${round(this.#scaleX)} ${round(this.#scaleY)}) translate(${-px} ${-py})`,
    )
  }
}

const states = new WeakMap<Element, PartState>()

function stateFor(el: Element, pivot: readonly [number, number]) {
  let s = states.get(el)
  if (!s) {
    s = new PartState(el as SVGElement, pivot)
    states.set(el, s)
  }
  return s
}

/** The state object for one part of a Jarvis <svg>: tween this with GSAP. */
export function partState(root: Element, id: PartId): PartState | null {
  const el = root.querySelector(`[data-part="${id}"]`)
  return el ? stateFor(el, PIVOTS[id]) : null
}

/**
 * Reset every part (and the scalable glow layers) to neutral.
 * Call it before applying a pose: on mount, and at the start of each scene branch.
 */
export function rigJarvis(root: Element) {
  for (const id of PART_IDS) partState(root, id)?.reset()
  for (const s of glowStates(root, 'halo')) s.reset()
  for (const s of glowStates(root, 'rays')) s.reset()
}

/** Light layers that scale (halo, rays) get a state object, centred on the belly. */
function glowStates(root: Element, name: 'halo' | 'rays') {
  return [...root.querySelectorAll(`[data-light="${name}"]`)].map((el) => stateFor(el, LIGHT_PIVOT))
}

/** Everything to tween for one light layer. */
function lightTargets(root: Element, name: string): gsap.TweenTarget[] {
  if (name === 'halo' || name === 'rays') return glowStates(root, name)
  return [...root.querySelectorAll(`[data-light="${name}"]`)]
}

/** The full transform for one part in a pose (missing values = neutral). */
export function partVars(pose: Pose, id: PartId) {
  const t = { ...PART_DEFAULTS[id], ...pose.parts[id] }
  return {
    x: t.x ?? 0,
    y: t.y ?? 0,
    rotation: t.rotation ?? 0,
    scaleX: t.scaleX ?? t.scale ?? 1,
    scaleY: t.scaleY ?? t.scale ?? 1,
    opacity: t.opacity ?? 1,
  }
}

/** Put Jarvis (the <svg> root) into a pose, instantly or as a tween. */
export function applyPose(root: Element, pose: PoseName | Pose, { duration = 0, ease = 'power2.inOut' }: TweenOptions = {}) {
  const p = typeof pose === 'string' ? POSES[pose] : pose
  for (const id of PART_IDS) {
    const target = partState(root, id)
    if (!target) continue
    const vars = partVars(p, id)
    if (duration > 0) gsap.to(target, { ...vars, duration, ease, overwrite: 'auto' })
    else gsap.set(target, vars)
  }
}

/** The strength of every glowing layer for a light mood. */
function lightVars(level: LightLevel): Record<string, gsap.TweenVars> {
  const L = LIGHTS[level]
  return {
    fill: { opacity: L.fill },
    core: { opacity: L.core },
    halo: { opacity: L.halo, scale: L.haloScale },
    rays: { opacity: L.rays, scale: L.raysScale },
    'tip-bulb': { opacity: L.tip },
    'tip-glow': { opacity: L.tip * 0.85 },
    rim: { opacity: L.rim },
    pool: { opacity: L.pool },
  }
}

/** Set Jarvis's light mood, instantly or as a tween. */
export function applyLight(root: Element, level: LightLevel, { duration = 0, ease = 'power1.inOut' }: TweenOptions = {}) {
  for (const [name, vars] of Object.entries(lightVars(level))) {
    const targets = lightTargets(root, name)
    if (!targets.length) continue
    if (duration > 0) gsap.to(targets, { ...vars, duration, ease, overwrite: 'auto' })
    else gsap.set(targets, vars)
  }
}

// ── timeline helpers: for scroll scenes, where scrolling plays the timeline ──

type Timeline = gsap.core.Timeline
type StepOptions = { duration?: number; ease?: string; position?: gsap.Position }

const resolve = (pose: PoseName | Pose) => (typeof pose === 'string' ? POSES[pose] : pose)

/** Add tweens that move the listed parts (default: all) into a pose, all starting together. */
export function poseTo(
  tl: Timeline,
  root: Element,
  pose: PoseName | Pose,
  { parts = PART_IDS, duration = 0.5, ease = 'power2.inOut', position }: StepOptions & { parts?: readonly PartId[] } = {},
) {
  const p = resolve(pose)
  const label = nextLabel(tl, position)
  for (const id of parts) {
    const target = partState(root, id)
    if (target) tl.to(target, { ...partVars(p, id), duration, ease }, label)
  }
  return label
}

/** Add tweens that change the light mood. */
export function lightTo(tl: Timeline, root: Element, level: LightLevel, { duration = 0.3, ease = 'none', position }: StepOptions = {}) {
  const label = nextLabel(tl, position)
  for (const [name, vars] of Object.entries(lightVars(level))) {
    const targets = lightTargets(root, name)
    if (targets.length) tl.to(targets, { ...vars, duration, ease }, label)
  }
  return label
}

/**
 * Antennae and wings arriving in a pose: they swing past the target by the
 * pose's follow-through amount, then spring back, so they trail the body.
 */
export function followThroughTo(
  tl: Timeline,
  root: Element,
  pose: PoseName | Pose,
  parts: readonly SecondaryPart[],
  { duration = 0.6, position }: StepOptions = {},
) {
  const p = resolve(pose)
  const label = nextLabel(tl, position)
  for (const id of parts) {
    const state = partState(root, id)
    if (!state) continue
    const target = partVars(p, id)
    const swing = p.followThrough[id] ?? 0
    tl.to(state, { ...target, rotation: target.rotation + swing, duration: duration * 0.4, ease: 'power2.out' }, label)
    tl.to(state, { rotation: target.rotation, duration: duration * 0.6, ease: 'back.out(3)' }, `${label}+=${duration * 0.4}`)
  }
  return label
}

let labelCount = 0
/** A label at `position` (default: the end of the timeline), so several tweens can start together. */
function nextLabel(tl: Timeline, position?: gsap.Position) {
  const label = `jarvis-${++labelCount}`
  tl.addLabel(label, position ?? '>')
  return label
}

/**
 * Re-express a pose with the body at rest: whatever x / y the pose gives the
 * body is moved onto the body's direct children instead (the body must not be
 * rotated or scaled in that pose). It looks identical,
 * but each part can then be tweened on its own while the body stays still.
 */
export function rebaseBody(pose: PoseName | Pose): Pose {
  const p = resolve(pose)
  const bx = p.parts.body?.x ?? 0
  const by = p.parts.body?.y ?? 0
  const parts = { ...p.parts, body: { ...p.parts.body, x: 0, y: 0 } }
  for (const id of BODY_CHILDREN) {
    const t = p.parts[id] ?? {}
    parts[id] = { ...t, x: (t.x ?? 0) + bx, y: (t.y ?? 0) + by }
  }
  return { ...p, parts }
}

/** Every part except the springy ones (antennae, wings), for poses that move those separately. */
export const PRIMARY_PARTS: readonly PartId[] = PART_IDS.filter((id) => !(SECONDARY_PARTS as readonly PartId[]).includes(id))

/**
 * Turn the body by `deg` around the point where his feet touch the ground
 * instead of the body's own pivot (higher up), so a wobble rocks on his feet
 * instead of sliding them. Tween the body's state with the result.
 */
export function tiltOnFeet(deg: number) {
  const h = GROUND - PIVOTS.body[1]
  const r = (deg * Math.PI) / 180
  return { rotation: deg, x: h * Math.sin(r), y: h * (1 - Math.cos(r)) }
}
