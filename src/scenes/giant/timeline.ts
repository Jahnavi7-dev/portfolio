// ─────────────────────────────────────────────────────────────
//  Scene 2, Giant mode: the scroll timeline.
//  Timeline units are arbitrary; the whole timeline is stretched
//  over the scene's scroll length (see GiantScene).
//
//  Story: the sky turns to storm → Jarvis tumbles in and lands →
//  charges up → unfolds panel by panel into a giant → leaps →
//  ground slam: shake, crack of light, skill tiles burst out →
//  the groups land one by one → he shrinks back, dizzy and happy.
//
//  Only transform and opacity are animated.
// ─────────────────────────────────────────────────────────────

import gsap from 'gsap'
import {
  PRIMARY_PARTS,
  applyLight,
  applyPose,
  followThroughTo,
  lightTo,
  partState,
  poseTo,
  rigJarvis,
  tiltOnFeet,
} from '../../components/jarvis/animate'
import { POSES, type Pose } from '../../components/jarvis/poses'
import { GROUND, SECONDARY_PARTS, VIEW, type PartId, type SecondaryPart } from '../../components/jarvis/rig'
import { tumbling } from '../links'
import { offsetIn, type SceneBuildArgs } from '../Scene'
import { skyLayer } from '../SkyStack'
import { placeDizzyStars } from './StormArt'

/** How far down his drawing his feet are (0 = top, 1 = bottom). Scaling happens around this point. */
const FEET = (GROUND - VIEW.y) / VIEW.h

const { standing, charging, slam } = POSES

/** Tumbling in from the sky: arms up, wings out, a worried frown (the same pose he links in with). */
const falling: Pose = tumbling

/** Full giant: wings flared, arms out and extended, big fists, antennae up, determined grin. */
const giant: Pose = {
  ...standing,
  light: 'blazing',
  parts: {
    head: { rotation: -4 },
    'antenna-left': { rotation: -8 },
    'antenna-right': { rotation: 8 },
    'antenna-left-tip': { x: -3, y: -12 },
    'antenna-right-tip': { x: 3, y: -12 },
    'wing-upper-left': { rotation: 70 },
    'wing-upper-right': { rotation: -70 },
    'wing-lower-left': { rotation: 42 },
    'wing-lower-right': { rotation: -42 },
    // telescoping arms; the hands keep the stretch, so the fists grow too
    'arm-left': { rotation: 38, scaleY: 1.15 },
    'arm-right': { rotation: -38, scaleY: 1.15 },
    'hand-left': { scaleX: 1.15 },
    'hand-right': { scaleX: 1.15 },
    'leg-left': { rotation: 8 },
    'leg-right': { rotation: -8 },
    'foot-left': { rotation: -8 },
    'foot-right': { rotation: 8 },
    'lid-left': { y: -13, rotation: 14 },
    'lid-right': { y: -13, rotation: -14 },
    mouth: { scaleX: 1.25, scaleY: 1.1 },
    shadow: { scaleX: 1.3 },
  },
  followThrough: {
    'antenna-left': -16,
    'antenna-left-tip': -20,
    'antenna-right': 16,
    'antenna-right-tip': 20,
    'wing-upper-left': 14,
    'wing-upper-right': -14,
    'wing-lower-left': 10,
    'wing-lower-right': -10,
  },
}

/** Wind-up before the leap: squashed low, arms swung back, wings tucked. */
const windUp: Pose = {
  ...giant,
  parts: {
    ...giant.parts,
    body: { y: 18, scaleY: 0.86, scaleX: 1.08 },
    head: { y: 4 },
    'arm-left': { rotation: -32, scaleY: 1.15 },
    'arm-right': { rotation: 32, scaleY: 1.15 },
    'wing-upper-left': { rotation: 8 },
    'wing-upper-right': { rotation: -8 },
    'wing-lower-left': { rotation: 4 },
    'wing-lower-right': { rotation: -4 },
    'antenna-left': { rotation: 14 },
    'antenna-right': { rotation: -14 },
    mouth: { scaleX: 0.8, scaleY: 0.2 },
  },
}

/** In the air: stretched tall, both fists overhead, legs tucked. */
const airborne: Pose = {
  ...giant,
  parts: {
    ...giant.parts,
    body: { y: -6, scaleY: 1.08, scaleX: 0.94 },
    'arm-left': { rotation: 165, scaleY: 1.15 },
    'arm-right': { rotation: -165, scaleY: 1.15 },
    'wing-upper-left': { rotation: 88 },
    'wing-upper-right': { rotation: -88 },
    'wing-lower-left': { rotation: 52 },
    'wing-lower-right': { rotation: -52 },
    'leg-left': { rotation: 26 },
    'leg-right': { rotation: -26 },
    'foot-left': { rotation: 30 },
    'foot-right': { rotation: -30 },
    'antenna-left': { rotation: -22 },
    'antenna-right': { rotation: 22 },
    mouth: { scaleX: 0.8, scaleY: 0.2 },
    shadow: { scale: 0.7, opacity: 0.6 },
  },
}

/** Afterwards: dizzy and delighted. Head tilted, big smile, sleepy lids, arms loose. */
const dizzyHappy: Pose = {
  ...standing,
  light: 'normal',
  parts: {
    head: { rotation: 8 },
    'lid-left': { y: -20 },
    'lid-right': { y: -20 },
    mouth: { scaleX: 1.35, scaleY: 1.45 },
    'arm-left': { rotation: 30 },
    'arm-right': { rotation: -24 },
    'antenna-left': { rotation: -14 },
    'antenna-left-tip': { rotation: -22 },
    'antenna-right': { rotation: 20 },
    'antenna-right-tip': { rotation: 26 },
    'wing-upper-left': { rotation: 10 },
    'wing-upper-right': { rotation: -14 },
  },
  followThrough: { 'antenna-left': 14, 'antenna-right': -14, 'antenna-left-tip': 18, 'antenna-right-tip': -18 },
}

/** The same pseudo-random numbers every time, so the tile burst looks the same on every visit. */
function seeded(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

const WINGS_LOWER: SecondaryPart[] = ['wing-lower-left', 'wing-lower-right']
const WINGS_UPPER: SecondaryPart[] = ['wing-upper-left', 'wing-upper-right']
const ANTENNAE: SecondaryPart[] = ['antenna-left', 'antenna-left-tip', 'antenna-right', 'antenna-right-tip']
const ARMS: PartId[] = ['arm-left', 'arm-right', 'hand-left', 'hand-right']

export function buildGiant({ stage, tl, mode, link, jarvis }: SceneBuildArgs & { jarvis: SVGSVGElement }) {
  const desktop = mode === 'desktop'
  const q = (name: string, root: ParentNode = stage) => root.querySelector<HTMLElement>(`[data-anim="${name}"]`)
  const qa = (name: string, root: ParentNode = stage) => [...root.querySelectorAll<HTMLElement>(`[data-anim="${name}"]`)]
  const part = (id: PartId) => partState(jarvis, id)!
  const mover = q('mover')!
  const shakeLayer = q('shake')!
  const crack = q('crack')!
  const flash = q('flash')!
  const bubble = q('bubble')
  const dizzy = q('dizzy')
  const groups = qa('group')
  const body = part('body')
  const pupils = [part('pupil-left'), part('pupil-right')]
  const rest = PRIMARY_PARTS.filter((id) => !ARMS.includes(id) && id !== 'shell')

  // His normal size, as a fraction of the giant: about a third of the screen tall.
  const small = desktop ? 0.32 : 0.5
  const grow = (f: number) => small + (1 - small) * f

  // ── start: up in the sky, tumbling; the light on ──
  rigJarvis(jarvis)
  applyPose(jarvis, falling)
  applyLight(jarvis, 'normal')
  gsap.set(mover, { transformOrigin: `50% ${FEET * 100}%`, scale: small })
  gsap.set(crack, { scaleX: 0, transformOrigin: '50% 50%' })
  if (bubble) gsap.set(bubble, { scale: 0.6, transformOrigin: '100% 100%' })
  const stars = { angle: 0 }
  if (dizzy) placeDizzyStars(dizzy, 0)

  const at = link?.carry({ mover, jarvis })

  // ── the storm rolls in (over the whole sky); clouds drift in from the right ──
  tl.to(skyLayer('storm'), { opacity: 1, duration: desktop ? 2.2 : 1, ease: 'power1.inOut' }, 0)
  tl.to([q('clouds-far'), q('clouds-near')], { opacity: 1, duration: desktop ? 2.2 : 1, ease: 'power1.inOut' }, 0)

  // ── he tumbles in from above and lands ──
  // (wide screens: he is already falling, from Listener, so no wait)
  const FALL = link?.in ? 0 : desktop ? 1 : 0.2
  const fallTime = desktop ? 1.4 : 1.1
  tl.fromTo(
    mover,
    link?.in && at ? at(link.in.to) : { y: () => -(offsetIn(mover, stage).top + mover.offsetHeight + 40) },
    { x: 0, y: 0, scale: small, duration: fallTime, ease: 'power2.in' },
    FALL,
  )
  tl.fromTo(body, { rotation: link?.in ? -360 : -450 }, { rotation: 0, duration: fallTime, ease: 'power2.in' }, FALL)
  tl.to(part('shadow'), { scaleX: 1, scaleY: 1, opacity: 1, duration: fallTime * 0.5, ease: 'power1.in' }, FALL + fallTime * 0.5)

  const LAND = FALL + fallTime
  tl.to(body, { y: 14, scaleX: 1.14, scaleY: 0.8, duration: 0.15, ease: 'power2.out' }, LAND)
  poseTo(tl, jarvis, standing, { parts: PRIMARY_PARTS, duration: 0.45, ease: 'back.out(2)', position: LAND + 0.15 })
  followThroughTo(tl, jarvis, standing, SECONDARY_PARTS, { duration: 0.7, position: LAND })

  // ── charging up: fists in, light to blazing, sparks; antennae and wings lag behind ──
  const CHARGE = LAND + (desktop ? 0.7 : 0.5)
  const chargeTime = desktop ? 1.6 : 1
  poseTo(tl, jarvis, charging, { parts: PRIMARY_PARTS, duration: 0.5, position: CHARGE })
  followThroughTo(tl, jarvis, charging, SECONDARY_PARTS, { duration: 0.8, position: CHARGE + 0.1 })
  lightTo(tl, jarvis, 'blazing', { duration: chargeTime, ease: 'power1.in', position: CHARGE })
  // sparks crackle, his body trembles (both end where they started)
  const sparkFlicks = desktop ? 7 : 5
  tl.to(part('fx-charge'), { opacity: 0.3, duration: 0.09, repeat: sparkFlicks, yoyo: true, ease: 'none' }, CHARGE + 0.5)
  tl.to(body, { x: 2.5, duration: 0.06, repeat: desktop ? 11 : 7, yoyo: true, ease: 'none' }, CHARGE + 0.5)

  // ── unfolding, panel by panel, growing at every click ──
  const UNFOLD = CHARGE + chargeTime + 0.1
  const step = desktop ? 0.7 : 0.6
  const clunk = (f: number, at: number) => tl.to(mover, { scale: grow(f), duration: step * 0.8, ease: 'back.out(1.8)' }, at)
  if (desktop) {
    clunk(0.25, UNFOLD)
    followThroughTo(tl, jarvis, giant, WINGS_LOWER, { duration: step, position: UNFOLD })
    clunk(0.5, UNFOLD + step)
    followThroughTo(tl, jarvis, giant, WINGS_UPPER, { duration: step, position: UNFOLD + step })
    clunk(0.75, UNFOLD + step * 2)
    poseTo(tl, jarvis, giant, { parts: ARMS, duration: step * 0.8, ease: 'back.out(2)', position: UNFOLD + step * 2 })
  } else {
    clunk(0.5, UNFOLD)
    followThroughTo(tl, jarvis, giant, [...WINGS_LOWER, ...WINGS_UPPER], { duration: step, position: UNFOLD })
    poseTo(tl, jarvis, giant, { parts: ARMS, duration: step * 0.8, ease: 'back.out(2)', position: UNFOLD })
  }
  // last click: the shell's plates push out, head and antennae rise, sparks fade
  const LAST = UNFOLD + step * (desktop ? 3 : 1)
  clunk(1, LAST)
  tl.to(part('shell'), { scale: 1.1, duration: step * 0.3, ease: 'power2.out' }, LAST)
  tl.to(part('shell'), { scale: 1, duration: step * 0.5, ease: 'back.out(3)' }, LAST + step * 0.3)
  poseTo(tl, jarvis, giant, { parts: rest, duration: step * 0.8, ease: 'back.out(2)', position: LAST })
  followThroughTo(tl, jarvis, giant, ANTENNAE, { duration: step * 1.2, position: LAST })

  // the speech bubble, while he's at full size
  let LEAP = LAST + step + (desktop ? 0.3 : 0.2)
  if (bubble && desktop) {
    tl.to(bubble, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, LAST + step)
    tl.to(bubble, { opacity: 0, scale: 0.85, duration: 0.25 }, LAST + step + 1.2)
    LEAP = LAST + step + 1.5
  }

  // ── leap, then slam the ground with both fists ──
  poseTo(tl, jarvis, windUp, { duration: 0.4, ease: 'power2.inOut', position: LEAP })
  const AIR = LEAP + 0.45
  tl.to(mover, { y: () => -window.innerHeight * (desktop ? 0.07 : 0.05), duration: 0.35, ease: 'power2.out' }, AIR)
  poseTo(tl, jarvis, airborne, { duration: 0.3, ease: 'power2.out', position: AIR })
  tl.to(mover, { y: 0, duration: 0.25, ease: 'power3.in' }, AIR + 0.35)
  poseTo(tl, jarvis, slam, { parts: PRIMARY_PARTS, duration: 0.25, ease: 'power3.in', position: AIR + 0.35 })
  const IMPACT = AIR + 0.6
  followThroughTo(tl, jarvis, slam, SECONDARY_PARTS, { duration: 0.8, position: IMPACT - 0.05 })

  // ── impact: a short real-time shake (only on the way down), a flash, the crack spreads ──
  let shakeTl: gsap.core.Timeline | null = null
  const shake = () => {
    const st = tl.scrollTrigger
    if (!st || st.direction !== 1 || !st.isActive) return
    shakeTl?.kill()
    const a = desktop ? 6 : 3 // pixels
    shakeTl = gsap
      .timeline({ defaults: { duration: 0.06, ease: 'none' } })
      .to(shakeLayer, { x: a, y: -a * 0.5 })
      .to(shakeLayer, { x: -a, y: a * 0.4 })
      .to(shakeLayer, { x: a * 0.6, y: a * 0.3 })
      .to(shakeLayer, { x: -a * 0.4, y: -a * 0.3 })
      .to(shakeLayer, { x: a * 0.2, y: 0 })
      .to(shakeLayer, { x: 0, y: 0, duration: 0.08 })
  }
  tl.call(shake, undefined, IMPACT)
  tl.to(crack, { opacity: 1, duration: 0.05 }, IMPACT)
  tl.to(crack, { scaleX: 1, duration: 0.7, ease: 'power3.out' }, IMPACT)
  tl.to(flash, { opacity: desktop ? 0.35 : 0.25, duration: 0.05 }, IMPACT)
  tl.to(flash, { opacity: 0, duration: 0.4, ease: 'power1.out' }, IMPACT + 0.05)

  // he stands back up (still giant); the crack keeps a faint glow
  const RISE = IMPACT + 0.9
  poseTo(tl, jarvis, giant, { parts: PRIMARY_PARTS, duration: 0.8, position: RISE })
  followThroughTo(tl, jarvis, giant, SECONDARY_PARTS, { duration: 1, position: RISE })
  tl.to(crack, { opacity: 0.35, duration: 1.2 }, RISE)

  let SHRINK: number
  if (desktop) {
    SHRINK = burstAndLand(IMPACT, RISE + 0.4)
  } else {
    SHRINK = RISE + 0.9
    revealGroupsOnScroll()
  }

  // ── he shrinks back: dizzy, wobbling, delighted; the light settles ──
  const shrinkTime = desktop ? 1.6 : 0.9
  if (desktop) {
    const slot = q('jarvis-slot')!
    // Stand on the ground under the empty sixth grid cell: centred on its column,
    // no taller than the space from the cell's top down to the ground, and still small.
    const fit = () => {
      const at = offsetIn(slot, stage)
      const from = offsetIn(mover, stage)
      const groundY = from.top + mover.offsetHeight * FEET
      const room = groundY - at.top
      const s = Math.min(0.4, (slot.offsetWidth * 0.95) / mover.offsetWidth, (room * 0.95) / (mover.offsetHeight * FEET))
      return { s, x: at.left + slot.offsetWidth / 2 - (from.left + mover.offsetWidth / 2), y: 0 }
    }
    tl.to(mover, { scale: () => fit().s, x: () => fit().x, y: () => fit().y, duration: shrinkTime, ease: 'power2.inOut' }, SHRINK)
  } else {
    tl.to(mover, { scale: small, duration: shrinkTime, ease: 'power2.inOut' }, SHRINK)
  }
  poseTo(tl, jarvis, dizzyHappy, { parts: PRIMARY_PARTS, duration: 0.6, position: SHRINK })
  followThroughTo(tl, jarvis, dizzyHappy, SECONDARY_PARTS, { duration: 0.9, position: SHRINK + 0.1 })
  lightTo(tl, jarvis, 'normal', { duration: shrinkTime, position: SHRINK })

  const WOBBLE = SHRINK + 0.6
  const tilts = desktop ? [-9, 8, -6, 4, 0] : [-7, 5, 0]
  tilts.forEach((deg, i) => tl.to(body, { ...tiltOnFeet(deg), duration: 0.28, ease: 'sine.inOut' }, WOBBLE + i * 0.28))
  const wobbleEnd = WOBBLE + tilts.length * 0.28
  // eyes rolling round
  const r = 3
  tl.to(
    pupils,
    {
      keyframes: [
        { x: r, y: 0 }, { x: 0, y: r }, { x: -r, y: 0 }, { x: 0, y: -r },
        { x: r, y: 0 }, { x: 0, y: r }, { x: -r, y: 0 }, { x: 0, y: 0 },
      ],
      duration: wobbleEnd - WOBBLE,
      ease: 'none',
    },
    WOBBLE,
  )

  // little stars circle over his head
  const END = wobbleEnd + (desktop ? 1.2 : 0.6)
  if (dizzy) {
    tl.to(dizzy, { opacity: 1, duration: 0.3 }, SHRINK + 0.4)
    tl.to(stars, { angle: Math.PI * 5, duration: END - SHRINK - 0.4, ease: 'none', onUpdate: () => placeDizzyStars(dizzy, stars.angle) }, SHRINK + 0.4)
    tl.to(dizzy, { opacity: 0, duration: 0.5 }, END - 0.5)
  }

  // ── wide screens: still a bit dizzy, he takes off (links.ts zigzags him into the dark field) ──
  if (link?.out && at) {
    poseTo(tl, jarvis, link.out.pose, { duration: 0.4, position: END })
    followThroughTo(tl, jarvis, link.out.pose, SECONDARY_PARTS, { duration: 0.6, position: END })
    lightTo(tl, jarvis, link.out.light, { duration: 0.3, position: END })
    tl.to(mover, { ...at(link.out.from), duration: 0.9, ease: 'power2.inOut' }, END + 0.1)
  }

  // ── for the whole scene: slow cloud parallax ──
  const total = Math.max(tl.duration(), END)
  tl.fromTo(q('clouds-far'), { xPercent: 6 }, { xPercent: -3, duration: total, ease: 'none' }, 0)
  tl.fromTo(q('clouds-near'), { xPercent: 14, y: 0 }, { xPercent: -6, y: desktop ? 18 : 8, duration: total, ease: 'none' }, 0)

  return () => {
    shakeTl?.kill()
    gsap.set(shakeLayer, { clearProps: 'transform' })
  }

  /**
   * Desktop: every chip bursts out of the crack and hangs in the air, then
   * the groups land one per scroll step, in resume order: first the panel
   * and its heading, then its chips fly into place. Returns when it's done.
   */
  function burstAndLand(impact: number, firstGroup: number) {
    const rand = seeded(11)
    // the crack is an <svg> (no offsetTop); its only transform is scaleX, so its rect's height is true
    const crackPoint = () => {
      const c = crack.getBoundingClientRect()
      return { x: stage.clientWidth / 2, y: c.top + c.height / 2 - stage.getBoundingClientRect().top }
    }
    const home = (chip: HTMLElement) => {
      const o = offsetIn(chip, stage)
      return { x: o.left + chip.offsetWidth / 2, y: o.top + chip.offsetHeight / 2 }
    }
    const groupStep = 1.2
    groups.forEach((group, gi) => {
      const at = firstGroup + gi * groupStep
      tl.fromTo(q('group-bg', group), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, at)
      tl.fromTo(q('group-title', group), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, at + 0.12)

      qa('chip', group).forEach((chip, k) => {
        // where it hangs in the air: somewhere above the crack, tilted
        const hx = 0.16 + rand() * 0.68
        const hy = 0.4 + rand() * 0.4
        const tilt = (rand() - 0.5) * 56
        const delay = rand() * 0.45
        const hover = () => ({ x: hx * stage.clientWidth - home(chip).x, y: hy * stage.clientHeight - home(chip).y })
        const burstAt = impact + 0.05 + delay
        const landAt = at + 0.2 + k * 0.07

        tl.fromTo(
          chip,
          { x: () => crackPoint().x - home(chip).x, y: () => crackPoint().y - home(chip).y, scale: 0.2, rotation: 0, opacity: 0 },
          { x: () => hover().x, y: () => hover().y, scale: 0.7, rotation: tilt, opacity: 1, duration: 0.6, ease: 'power2.out' },
          burstAt,
        )
        // drifts upward a little while it waits
        tl.to(chip, { y: () => hover().y - 28, rotation: tilt * 0.5, duration: landAt - (burstAt + 0.6), ease: 'none' }, burstAt + 0.6)
        tl.to(chip, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: 'back.out(1.4)' }, landAt)
      })
    })
    return firstGroup + groups.length * groupStep + 0.2
  }

  /** Phones and short screens: each group slides in as it scrolls into view (scrubbed, so it reverses). */
  function revealGroupsOnScroll() {
    for (const group of groups) {
      gsap
        .timeline({ scrollTrigger: { trigger: group, start: 'top 95%', end: 'top 65%', scrub: 0.5 } })
        .fromTo(group, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' })
        .fromTo(qa('chip', group), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }, 0.3)
    }
  }
}
