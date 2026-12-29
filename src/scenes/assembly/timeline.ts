// ─────────────────────────────────────────────────────────────
//  Scene 1, Assembly: the scroll timeline.
//  Timeline units are arbitrary. Scroll length is set in
//  AssemblyScene, and the whole timeline is stretched over it.
//
//  Story: pile → feet → shell → arms → head → wings click in →
//  light flickers on → eyes open → wobble, nearly falls → proud,
//  speech bubble → crouch → shoots up out of the window.
// ─────────────────────────────────────────────────────────────

import gsap from 'gsap'
import { applyLight, applyPose, followThroughTo, lightTo, partState, partVars, poseTo, rebaseBody, rigJarvis, tiltOnFeet } from '../../components/jarvis/animate'
import { POSES, type Pose } from '../../components/jarvis/poses'
import type { PartId, SecondaryPart } from '../../components/jarvis/rig'
import { FEET } from '../links'
import { offsetIn, type SceneBuildArgs } from '../Scene'

const standing = POSES.standing
const flying = POSES.flying

/** Standing, but still asleep: eyes shut, no mouth. Where parts land as they click in. */
const assembled: Pose = {
  ...standing,
  parts: { ...standing.parts, 'eye-left': { scaleY: 0.1 }, 'eye-right': { scaleY: 0.1 }, mouth: { opacity: 0 } },
}

/** Proud: chin up, big smile, arms out a little. */
const proud: Pose = {
  ...standing,
  parts: { ...standing.parts, head: { rotation: -6 }, mouth: { scale: 1.2 }, 'arm-left': { rotation: 16 }, 'arm-right': { rotation: -16 } },
}

/** Wind-up before take-off: squashed low, wings open, determined lids. */
const crouch: Pose = {
  ...standing,
  parts: {
    body: { y: 12, scaleY: 0.88, scaleX: 1.06 },
    'arm-left': { rotation: 40 },
    'arm-right': { rotation: -40 },
    'hand-left': { scale: 0.85 },
    'hand-right': { scale: 0.85 },
    'wing-upper-left': flying.parts['wing-upper-left'],
    'wing-lower-left': flying.parts['wing-lower-left'],
    'wing-upper-right': flying.parts['wing-upper-right'],
    'wing-lower-right': flying.parts['wing-lower-right'],
    'antenna-left': { rotation: -18 },
    'antenna-right': { rotation: 18 },
    'lid-left': { y: -12, rotation: 16 },
    'lid-right': { y: -12, rotation: -16 },
    mouth: { scaleX: 0.7, scaleY: 0.4 },
  },
}

/** Take-off: stretched tall, wings up, feet dangling. The mover element carries him away. */
const launch: Pose = {
  ...flying,
  parts: { ...flying.parts, body: { scaleY: 1.12, scaleX: 0.92 }, 'arm-left': { rotation: 150 }, 'arm-right': { rotation: -150 }, shadow: { scale: 0.3, opacity: 0 } },
}

export function buildAssembly({ stage, tl, mode, link, jarvis }: SceneBuildArgs & { jarvis: SVGSVGElement }) {
  const desktop = mode === 'desktop'
  const q = (name: string) => stage.querySelector<HTMLElement>(`[data-anim="${name}"]`)
  const part = (id: PartId) => partState(jarvis, id)
  const mover = q('mover')!
  const room = q('room')!
  const trail = q('trail')
  const bubble = q('bubble')

  // ── start: the pile, with the body at rest so each part can move alone ──
  rigJarvis(jarvis)
  applyPose(jarvis, rebaseBody('pile'))
  applyLight(jarvis, 'off')
  if (trail) gsap.set(trail, { scaleY: 0, transformOrigin: '50% 0%' })
  if (bubble) gsap.set(bubble, { scale: 0.6, transformOrigin: '100% 100%' })

  // The hint goes as soon as scrolling starts (and comes back at the very top).
  tl.to(q('hint'), { opacity: 0, duration: 0.25 }, 0)

  // ── assembly: each part lifts, then clicks into place with a small overshoot ──
  const k = desktop ? 1 : 0.7 // phones: quicker steps
  let n = 0
  const clickIn = (lifted: PartId[], nested: PartId[] = [], position: gsap.Position = '>') => {
    const label = `click-${++n}`
    tl.addLabel(label, position)
    for (const id of lifted) {
      const v = partVars(assembled, id)
      tl.to(part(id), { ...v, y: v.y - 26, duration: 0.5 * k, ease: 'power2.inOut' }, label)
      tl.to(part(id), { y: v.y, duration: 0.3 * k, ease: 'back.out(4)' }, `${label}+=${0.5 * k}`)
    }
    for (const id of nested) tl.to(part(id), { ...partVars(assembled, id), duration: 0.5 * k }, label)
    return label
  }

  clickIn(['leg-left', 'leg-right'], ['foot-left', 'foot-right'], 0.25)
  const shellAt = clickIn(['shell'], [], '>-0.05')
  poseTo(tl, jarvis, assembled, { parts: ['shadow'], duration: 0.6 * k, position: shellAt })
  clickIn(['arm-left'], ['hand-left'], '>-0.05')
  clickIn(['arm-right'], ['hand-right'], `<${0.2 * k}`)
  const headAt = clickIn(['head'], ['eye-left', 'eye-right'], '>-0.05')
  const antennae: SecondaryPart[] = ['antenna-left', 'antenna-left-tip', 'antenna-right', 'antenna-right-tip']
  followThroughTo(tl, jarvis, standing, antennae, { duration: 0.9 * k, position: `${headAt}+=${0.35 * k}` })

  // wings one at a time, each swinging past its spot and springing back
  const wings: SecondaryPart[] = ['wing-upper-left', 'wing-upper-right', 'wing-lower-left', 'wing-lower-right']
  wings.forEach((w, i) => {
    followThroughTo(tl, jarvis, standing, [w], { duration: 0.6 * k, position: i === 0 ? '>-0.2' : `<${0.15 * k}` })
  })

  // ── the belly light comes on LAST: a nervous flicker, then steady ──
  const lightAt = `light`
  tl.addLabel(lightAt, '>+0.15')
  const flicker = desktop
    ? (['flicker', 'off', 'flicker', 'soft', 'flicker', 'off', 'flicker'] as const)
    : (['flicker', 'off', 'flicker', 'off'] as const)
  flicker.forEach((level, i) => lightTo(tl, jarvis, level, { duration: level === 'off' ? 0.07 : 0.11, position: i === 0 ? lightAt : '>' }))
  lightTo(tl, jarvis, 'normal', { duration: 0.35 })
  tl.to(q('laptop-glow'), { opacity: 0.25, duration: 0.8 }, lightAt)

  // ── then the eyes open, and he looks around ──
  const eyes: PartId[] = ['eye-left', 'eye-right', 'mouth']
  poseTo(tl, jarvis, standing, { parts: eyes, duration: 0.35, ease: 'back.out(3)', position: '>+0.05' })
  const pupils = [part('pupil-left'), part('pupil-right')]
  tl.to(pupils, { x: -3.5, duration: 0.2 }, '>+0.05')
  tl.to(pupils, { x: 3.5, duration: 0.25 })
  tl.to(pupils, { x: 0, duration: 0.15 })

  // ── wobble: nearly falls over, flails, finds his balance ──
  const body = part('body')
  const flail: PartId[] = ['arm-left', 'arm-right', 'hand-left', 'hand-right', 'wing-upper-left', 'wing-upper-right']
  if (desktop) {
    tl.to(body, { ...tiltOnFeet(-6), duration: 0.25, ease: 'sine.inOut' }, '>+0.05')
    tl.to(body, { ...tiltOnFeet(8), duration: 0.3, ease: 'sine.inOut' })
    const nearFall = 'near-fall'
    tl.addLabel(nearFall, '>')
    tl.to(body, { ...tiltOnFeet(-15), duration: 0.45, ease: 'power1.out' }, nearFall)
    tl.to(part('arm-left'), { rotation: 80, duration: 0.25, ease: 'power2.out' }, nearFall)
    tl.to(part('arm-right'), { rotation: -115, duration: 0.25, ease: 'power2.out' }, nearFall)
    tl.to(part('wing-upper-left'), { rotation: 40, duration: 0.15, yoyo: true, repeat: 3, ease: 'sine.inOut' }, nearFall)
    tl.to(part('wing-upper-right'), { rotation: -40, duration: 0.15, yoyo: true, repeat: 3, ease: 'sine.inOut' }, nearFall)
    tl.to([part('pupil-left'), part('pupil-right')], { y: -3, duration: 0.2 }, nearFall)
    tl.to(body, { ...tiltOnFeet(7), duration: 0.3, ease: 'sine.inOut' }, `${nearFall}+=0.45`)
    tl.to(body, { ...tiltOnFeet(-3), duration: 0.22, ease: 'sine.inOut' })
    tl.to(body, { ...tiltOnFeet(0), duration: 0.2, ease: 'sine.out' })
    tl.to([part('pupil-left'), part('pupil-right')], { y: 0, duration: 0.2 }, '<')
  } else {
    tl.to(body, { ...tiltOnFeet(-8), duration: 0.3, ease: 'sine.inOut' }, '>+0.05')
    tl.to(body, { ...tiltOnFeet(5), duration: 0.25, ease: 'sine.inOut' })
    tl.to(body, { ...tiltOnFeet(0), duration: 0.2, ease: 'sine.out' })
  }

  // ── stands proudly (arms and wings settle back from the flailing) ──
  poseTo(tl, jarvis, proud, { parts: [...flail, 'head', 'mouth'], duration: 0.4, ease: 'back.out(2)', position: '<' })

  if (bubble && desktop) {
    tl.to(bubble, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, '>')
    tl.to(bubble, { opacity: 0, scale: 0.85, duration: 0.25 }, '>+1')
  } else {
    tl.to({}, { duration: 0.4 }) // a beat to admire him
  }

  // ── exit: crouch, power up, then shoot up out of the window ──
  const crouchAt = poseTo(tl, jarvis, crouch, { duration: 0.6, ease: 'power2.inOut', position: '>+0.1' })
  lightTo(tl, jarvis, 'blazing', { duration: 0.5, position: crouchAt })

  const launchAt = 'launch'
  tl.addLabel(launchAt, '>+0.1')
  poseTo(tl, jarvis, launch, { duration: 0.35, ease: 'power2.out', position: launchAt })

  if (link?.out) {
    // Wide screens: up out of the window, levelling off into a cruise over the
    // rooftops, where the next scene picks him up (see links.ts).
    // His feet sit 5% lower in the mover box than usual (the nudge onto the bench).
    const at = link.carry({ mover, jarvis, feet: FEET + 0.05 })(link.out.from)
    tl.to(mover, { x: at.x, y: at.y, scale: at.scale, duration: 1.1, ease: 'power2.out' }, launchAt)
    poseTo(tl, jarvis, link.out.pose, { duration: 0.4, position: `${launchAt}+=0.7` })
    lightTo(tl, jarvis, link.out.light, { duration: 0.4, position: `${launchAt}+=0.6` })
    if (trail) {
      tl.to(trail, { scaleY: 1, opacity: 1, duration: 0.4, ease: 'power2.out' }, `${launchAt}+=0.15`)
      tl.to(trail, { scaleY: 0.2, opacity: 0, duration: 0.4, ease: 'power1.in' }, `${launchAt}+=0.7`)
    }
  } else {
    // Where is "off the top"? Wide layout: the top of the screen. Stacked layout:
    // the top of the room box, which clips him so he never crosses the name panel.
    const clipper = () => (window.matchMedia('(min-width: 1024px)').matches ? stage : room)
    tl.to(
      mover,
      {
        y: () => -(offsetIn(mover, clipper()).top + mover.offsetHeight * 1.8 + 40),
        // drift toward the centre of the window on the way up
        x: () => (room.offsetWidth / 2 - (mover.offsetLeft + mover.offsetWidth / 2)) * 0.5,
        duration: 1.1,
        ease: 'power2.in',
      },
      launchAt,
    )
    if (trail) tl.to(trail, { scaleY: 1, opacity: 1, duration: 0.5, ease: 'power2.out' }, `${launchAt}+=0.15`)
  }

  // ── for the whole scene: the name panel brightens and grows a little; the room drifts ──
  const total = tl.duration()
  tl.to(q('panel'), { scale: desktop ? 1.04 : 1.02, duration: total * 0.6, ease: 'power1.out' }, 0)
  tl.to(q('panel-glow'), { opacity: 1, duration: total * 0.6, ease: 'power1.out' }, 0)
  if (desktop) {
    tl.to(stage.querySelector('[data-layer="stars"]'), { yPercent: 4, duration: total, ease: 'none' }, 0)
    tl.to(stage.querySelector('[data-layer="win-stars"]'), { y: 6, duration: total, ease: 'none' }, 0)
    tl.to(stage.querySelector('[data-layer="moon"]'), { y: 10, duration: total, ease: 'none' }, 0)
    tl.to(stage.querySelector('[data-layer="city-far"]'), { y: 10, duration: total, ease: 'none' }, 0)
    tl.to(stage.querySelector('[data-layer="city-near"]'), { y: 20, duration: total, ease: 'none' }, 0)
  }
}
