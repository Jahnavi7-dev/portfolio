// ─────────────────────────────────────────────────────────────
//  Scene 2, Builder upgrade: Trackly.
//  Jarvis flies in → tool arms unfold, proud → he pulls out the app
//  panels one at a time → they slide together and lock into the
//  "Trackly" window → he flies a beam of light through the deploy
//  path, lighting each node → flies off to the right.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import gsap from 'gsap'
import { applyLight, applyPose, followThroughTo, poseTo, rigJarvis } from '../../../components/jarvis/animate'
import { POSES, type Pose } from '../../../components/jarvis/poses'
import { SECONDARY_PARTS, mirrorX } from '../../../components/jarvis/rig'
import { resume, type Project } from '../../../data/resume'
import type { SceneBuildArgs } from '../../Scene'
import { bubbleIn, sceneKit } from '../anim'
import { ArtJarvis, ProjectScene, ProjectsHeading } from '../ProjectScene'
import { AppWindow, Pipeline } from './TracklyArt'

const { standing, flying } = POSES

/** Upgraded: tool arms out, chin up, big smile. */
export const builder: Pose = {
  ...standing,
  parts: {
    ...standing.parts,
    head: { rotation: -6 },
    mouth: { scale: 1.2 },
    'arm-left': { rotation: 18 },
    'arm-right': { rotation: -14 },
    'tool-left': { rotation: 8 },
    'tool-right': { rotation: -8 },
  },
}

/** Flying with the tool arms out. */
const flyingBuilder: Pose = {
  ...flying,
  parts: { ...flying.parts, 'tool-left': { rotation: 20 }, 'tool-right': { rotation: -20 } },
}

// the tip of his right tool arm (the one facing the window), in his drawing's units
const TOOL_TIP = [mirrorX(41), 199] as const

function buildTrackly(args: SceneBuildArgs, jarvis: SVGSVGElement) {
  const { tl, mode } = args
  const desktop = mode === 'desktop'
  const k = desktop ? 1 : 0.75 // phones: quicker
  const { q, qa, art, mover, box, jarvisPoint, feetTo, offTop, offRight, shown, part } = sceneKit(args, jarvis)

  const { link } = args
  const at = link?.carry({ mover, jarvis })

  rigJarvis(jarvis)
  applyPose(jarvis, flying)
  applyLight(jarvis, 'normal')

  // ── he flies in (wide screens: still flying from the workshop) and lands ──
  const arrive = link?.in && at ? at(link.in.to) : { x: offRight, y: offTop, scale: 1 }
  tl.fromTo(mover, arrive, { x: 0, y: 0, scale: 1, duration: 1.2 * k, ease: 'power2.out' }, 0)
  const LAND = 1.2 * k
  poseTo(tl, jarvis, standing, { duration: 0.4, ease: 'back.out(2)', position: LAND })
  followThroughTo(tl, jarvis, standing, SECONDARY_PARTS, { duration: 0.6, position: LAND })

  // ── upgrade: tool arms unfold from his shell; proud ──
  const UPGRADE = LAND + 0.5
  poseTo(tl, jarvis, builder, { duration: 0.6, ease: 'back.out(1.7)', position: UPGRADE })

  // ── he pulls out the app panels, one at a time ──
  const apps = shown(qa('app'))
  const win = q('window')!
  const tip = () => jarvisPoint(TOOL_TIP[0], TOOL_TIP[1])
  const spreadOut = [-6, 5, 4, -5]
  const PULL = UPGRADE + 0.7
  const each = 0.7 * k
  apps.forEach((app, i) => {
    const at = PULL + i * each
    // pushed out from the window's centre while they float
    const spread = () => {
      const c = box(app)
      const w = box(win)
      return { x: (c.x - w.x) * 0.35, y: (c.y - w.y) * 0.35 }
    }
    tl.fromTo(
      app,
      { x: () => tip().x - box(app).x, y: () => tip().y - box(app).y, scale: 0.15, rotation: -20, opacity: 0 },
      { x: () => spread().x, y: () => spread().y, scale: 0.9, rotation: spreadOut[i], opacity: 1, duration: 0.55 * k, ease: 'power2.out' },
      at,
    )
    // a little tug of the tool arm for each one
    tl.to(part('tool-right'), { rotation: -26, duration: 0.15 * k, ease: 'power2.out' }, at)
    tl.to(part('tool-right'), { rotation: -8, duration: 0.3 * k, ease: 'back.out(3)' }, at + 0.15 * k)
  })

  // ── they slide together and lock into one window ──
  const LOCK = PULL + apps.length * each + 0.15
  tl.to(apps, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: 'power3.inOut', stagger: 0.04 }, LOCK)
  tl.fromTo(q('window-frame'), { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, LOCK + 0.2)
  tl.fromTo(q('window-bar'), { opacity: 0, y: () => art.offsetWidth * 0.02 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, LOCK + 0.3)
  tl.to(q('window-glow'), { opacity: 1, duration: 0.12 }, LOCK + 0.5)
  tl.to(q('window-glow'), { opacity: 0, duration: 0.45 }, LOCK + 0.62)
  tl.to(part('mouth'), { scale: 1.35, duration: 0.2, ease: 'back.out(3)' }, LOCK + 0.5)

  // ── the deploy path appears; he takes off along it, lighting each node ──
  const PATH = LOCK + 1
  const nodes = qa('node')
  const lits = qa('node-lit')
  const beam = q('beam')!
  gsap.set(beam, { transformOrigin: '0% 50%', scaleX: 0 })
  gsap.set(lits, { opacity: 0 })
  tl.fromTo(q('pipeline'), { opacity: 0, y: () => art.offsetWidth * 0.04 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, PATH)

  const FLY = PATH + 0.5
  poseTo(tl, jarvis, flyingBuilder, { duration: 0.4, position: FLY })
  followThroughTo(tl, jarvis, flyingBuilder, SECONDARY_PARTS, { duration: 0.7, position: FLY })
  const hop = 0.8 * k
  nodes.forEach((node, i) => {
    const at = FLY + 0.2 + i * hop
    // his feet just above the node, a little smaller while flying
    const over = () => {
      const n = box(node)
      return feetTo(n.x, n.top - art.offsetWidth * 0.02)
    }
    tl.to(mover, { x: () => over().x, y: () => over().y, scale: 0.7, duration: hop * 0.75, ease: 'power1.inOut' }, at)
    tl.to(beam, { scaleX: i / (nodes.length - 1), duration: hop * 0.75, ease: 'power1.inOut' }, at)
    tl.to(lits[i], { opacity: 1, duration: 0.15 }, at + hop * 0.7)
  })

  // ── "Deployed!", then off to the right ──
  const DONE = FLY + 0.2 + nodes.length * hop
  bubbleIn(tl, q('bubble'), DONE, 0.9)
  tl.to(part('mouth'), { scale: 1.35, duration: 0.2 }, DONE)
  const EXIT = DONE + 1.1
  if (link?.out && at) {
    // wide screens: tools away, and up off the end of the deploy line (links.ts takes him on)
    poseTo(tl, jarvis, link.out.pose, { duration: 0.4, position: EXIT })
    tl.to(mover, { ...at(link.out.from), duration: 0.8, ease: 'power1.inOut' }, EXIT)
  } else {
    tl.to(mover, { x: offRight, y: () => -art.offsetWidth * 0.25, duration: 0.8, ease: 'power2.in' }, EXIT)
  }
}

export function TracklyScene({ project }: { project: Project }) {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const build = (args: SceneBuildArgs) => {
    if (jarvisRef.current) buildTrackly(args, jarvisRef.current)
  }
  // Reduced motion: the finished window and lit path, Jarvis standing with his tool arms out.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, builder)
    applyLight(jarvisRef.current, 'normal')
  }
  return (
    <ProjectScene
      project={project}
      heading={<ProjectsHeading />}
      scroll={{ desktop: 1, mobile: 0.3 }}
      build={build}
      reduced={reduced}
      links={{ in: 'top>trackly', out: 'trackly>summarization' }}
    >
      <AppWindow />
      <Pipeline />
      <ArtJarvis className="top-[22%] left-[-1%] h-[36%]" jarvisRef={jarvisRef} bubble={resume.scenes.trackly.bubble} />
    </ProjectScene>
  )
}
