// ─────────────────────────────────────────────────────────────
//  Small helpers the three project timelines share.
//  Positions come from layout (offsetLeft/Top), not from
//  getBoundingClientRect, so transforms never skew them.
// ─────────────────────────────────────────────────────────────

import gsap from 'gsap'
import { partState } from '../../components/jarvis/animate'
import { GROUND, VIEW, type PartId } from '../../components/jarvis/rig'
import { offsetIn, type SceneBuildArgs } from '../Scene'

/** How far down his drawing his feet are (0 = top, 1 = bottom). */
export const FEET = (GROUND - VIEW.y) / VIEW.h

/** A point of his drawing (viewBox units) as a fraction of his box. */
export const boxFraction = (x: number, y: number) => ({ fx: (x - VIEW.x) / VIEW.w, fy: (y - VIEW.y) / VIEW.h })

export type Box = { left: number; top: number; w: number; h: number; x: number; y: number }

export function sceneKit({ stage }: SceneBuildArgs, jarvis: SVGSVGElement) {
  const q = (name: string, root: ParentNode = stage) => root.querySelector<HTMLElement>(`[data-anim="${name}"]`)
  const qa = (name: string, root: ParentNode = stage) => [...root.querySelectorAll<HTMLElement>(`[data-anim="${name}"]`)]
  const art = q('art')!
  const mover = q('mover')!

  /** An element's box inside the art box, from layout. x / y = its centre. */
  const box = (el: HTMLElement): Box => {
    const o = offsetIn(el, art)
    return { left: o.left, top: o.top, w: el.offsetWidth, h: el.offsetHeight, x: o.left + el.offsetWidth / 2, y: o.top + el.offsetHeight / 2 }
  }
  /**
   * The same, from the element's on-screen rectangle. For elements whose
   * position comes from a CSS translate (offsets ignore those); use it only on
   * elements the timeline never moves.
   */
  const rectBox = (el: HTMLElement): Box => {
    const r = el.getBoundingClientRect()
    const a = art.getBoundingClientRect()
    return { left: r.left - a.left, top: r.top - a.top, w: r.width, h: r.height, x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 }
  }
  /** A point of Jarvis (viewBox units) at his home spot, inside the art box. */
  const jarvisPoint = (x: number, y: number) => {
    const m = box(mover)
    const f = boxFraction(x, y)
    return { x: m.left + m.w * f.fx, y: m.top + m.h * f.fy }
  }
  /** x / y that move Jarvis's feet to a point in the art box. */
  const feetTo = (x: number, y: number) => {
    const m = box(mover)
    return { x: x - (m.left + m.w / 2), y: y - (m.top + m.h * FEET) }
  }
  /** Moves that take Jarvis fully off the stage, above or to the right. */
  const offTop = () => -(offsetIn(mover, stage).top + mover.offsetHeight + 40)
  const offRight = () => stage.clientWidth - offsetIn(mover, stage).left + 40
  /** Only the elements this layout shows (phones show fewer). */
  const shown = (els: HTMLElement[]) => els.filter((el) => el.offsetParent !== null)
  const part = (id: PartId) => partState(jarvis, id)!

  gsap.set(mover, { transformOrigin: `50% ${FEET * 100}%` })

  return { q, qa, art, mover, box, rectBox, jarvisPoint, feetTo, offTop, offRight, shown, part }
}

/** The speech bubble pops in at `at` and out `hold` later. */
export function bubbleIn(tl: gsap.core.Timeline, bubble: HTMLElement | null, at: number, hold: number, side: 'left' | 'right' = 'left') {
  if (!bubble) return
  gsap.set(bubble, { scale: 0.6, transformOrigin: side === 'left' ? '80% 100%' : '20% 100%' })
  tl.to(bubble, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, at)
  tl.to(bubble, { opacity: 0, scale: 0.85, duration: 0.25 }, at + hold)
}
