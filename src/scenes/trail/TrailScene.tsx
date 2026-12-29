// ─────────────────────────────────────────────────────────────
//  Scene 6, the firefly trail: education and certifications.
//  Jarvis flies a winding trail through a dark field. Each milestone
//  lights up as he reaches it and its panel appears beside it, in
//  time order (school, then university). At the end of the trail the
//  two certificates unfold. Then he zooms on, past them.
//
//  Three layouts, one set of elements:
//    wide (1024px+ wide, 680px+ tall, motion OK): the whole screen is
//      pinned. Education panels on the left, certificates on the right,
//      the trail between them.
//    other screens with motion: only the "theatre" (heading and trail)
//      is pinned; the panels follow below and appear as they scroll in.
//    reduced motion: no pin. The lit trail with Jarvis standing at its
//      end, then the panels.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Jarvis } from '../../components/jarvis/Jarvis'
import { applyLight, applyPose, lightTo, partState, poseTo, rigJarvis } from '../../components/jarvis/animate'
import { POSES } from '../../components/jarvis/poses'
import { resume } from '../../data/resume'
import { CertificatePanel, EducationPanel } from '../../sections/Education'
import { bubbleIn } from '../projects/anim'
import { Bubble, HeadingPill } from '../HeadingPill'
import { FEET, type LegName } from '../links'
import { Scene, WIDE_QUERY, offsetIn, type SceneBuildArgs, type SceneMode } from '../Scene'
import { DOT_S, DOTS_PER_LEG, Fireflies, Hills, SMALL, TrailMarks, along, type Pt } from './TrailArt'

const text = resume.scenes.trail
// resume.ts lists the newest first; the trail goes in time order, school first
const STOPS = [...resume.education].reverse()
const { flying, standing } = POSES

/**
 * Wide layout geometry, as CSS variables:
 *   --edge   the page margin (the content is at most 72rem wide)
 *   --col-a  the education column (left)
 *   --col-c  the certificates column (right)
 */
const geometry = '[--edge:max(2rem,calc(50%-36rem))] [--col-a:min(24rem,30vw)] [--col-c:min(22rem,28vw)]'

function buildTrail(args: SceneBuildArgs, jarvis: SVGSVGElement) {
  const { stage, tl, mode, link } = args
  const wide = mode === 'desktop'
  const k = wide ? 1 : 0.8
  const q = (name: string) => stage.querySelector<HTMLElement>(`[data-anim="${name}"]`)!
  const qa = (name: string) => [...stage.querySelectorAll<HTMLElement>(`[data-anim="${name}"]`)]
  const box = q('trail-box')
  const mover = q('mover')
  const dots = qa('dot')
  const dotLits = qa('dot-lit')
  const nodes = qa('node')
  const nodeLits = qa('node-lit')
  const stops = qa('stop')
  const certs = qa('cert')
  const at = link?.carry({ mover, jarvis })

  rigJarvis(jarvis)
  applyPose(jarvis, flying)
  applyLight(jarvis, 'normal')
  // GSAP folds the CSS translate classes into xPercent; placing uses layout offsets, so zero it
  gsap.set(mover, { transformOrigin: `50% ${FEET * 100}%`, xPercent: 0, yPercent: 0 })

  // ── the trail's four points, in the trail box's pixels ──
  let cache: Pt[] | null = null
  const points = (): Pt[] => {
    if (cache) return cache
    if (!wide) {
      cache = SMALL.map((p) => ({ x: (p.x / 100) * box.clientWidth, y: (p.y / 100) * box.clientHeight }))
      return cache
    }
    // beside each panel, far enough out that he never covers it; his body centred on the panel
    const b = offsetIn(box, stage)
    const side = (el: HTMLElement) => {
      const o = offsetIn(el, stage)
      return { l: o.left - b.left, r: o.left - b.left + el.offsetWidth, cy: o.top - b.top + el.offsetHeight / 2 }
    }
    const mh = mover.offsetHeight
    const gap = 24 + mh * 0.45
    const lift = mh * 0.38
    const [school, uni] = stops.map(side)
    const certCol = side(q('cert-col'))
    const start = link?.in ? { x: link.in.to.x * stage.clientWidth, y: link.in.to.y * window.innerHeight } : { x: box.clientWidth / 2, y: box.clientHeight * 0.92 }
    cache = [
      { x: start.x - b.left, y: start.y - b.top },
      { x: school.r + gap, y: school.cy + lift },
      { x: uni.r + gap, y: uni.cy + lift },
      { x: certCol.l - gap, y: certCol.cy + lift },
    ]
    return cache
  }
  const forget = () => (cache = null)

  // where his feet go for a point of the trail box
  const feetTo = (p: Pt) => {
    const b = offsetIn(box, stage)
    const m = offsetIn(mover, stage)
    return { x: b.left + p.x - (m.left + mover.offsetWidth / 2), y: b.top + p.y - (m.top + mover.offsetHeight * FEET) }
  }

  // wide screens: move the dots and milestones onto the measured trail
  const placeMarks = () => {
    forget()
    if (!wide) return
    const pts = points()
    const put = (el: HTMLElement, p: Pt) => gsap.set(el, { x: p.x - (el.offsetLeft + el.offsetWidth / 2), y: p.y - (el.offsetTop + el.offsetHeight / 2) })
    dots.forEach((d, j) => put(d, along(pts, DOT_S[j])))
    nodes.forEach((n, i) => put(n, pts[i + 1]))
  }
  placeMarks()
  ScrollTrigger.addEventListener('refreshInit', forget)
  ScrollTrigger.addEventListener('refresh', placeMarks)

  // ── he arrives (wide screens: still zigzagging in from Giant mode) ──
  const path = { s: 0 }
  const fly = () => gsap.set(mover, { ...feetTo(along(points(), path.s)), scale: 1 })
  let T = 0
  if (!(link?.in && at)) {
    tl.fromTo(
      mover,
      { x: () => feetTo(points()[0]).x + box.clientWidth * 0.6, y: () => feetTo(points()[0]).y + box.clientHeight * 0.2 },
      { x: () => feetTo(points()[0]).x, y: () => feetTo(points()[0]).y, duration: 0.8, ease: 'power2.out' },
      0,
    )
    T = 0.8
  }
  bubbleIn(tl, q('bubble'), T + 0.1, 1.4, 'right')

  // ── along the trail, one milestone at a time ──
  const legTime = 1.1 * k
  const hold = 0.5 * k
  const fadeIn = { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }
  for (let i = 0; i < 3; i++) {
    tl.fromTo(path, { s: i }, { s: i + 1, duration: legTime, ease: 'none', immediateRender: false, onUpdate: fly }, T)
    for (let j = 0; j < DOTS_PER_LEG; j++) {
      const n = i * DOTS_PER_LEG + j
      tl.fromTo(dotLits[n], { opacity: 0 }, { opacity: 1, duration: 0.12 }, T + ((j + 0.5) / DOTS_PER_LEG) * legTime)
    }
    const reach = T + legTime
    tl.fromTo(nodeLits[i], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, reach)
    lightTo(tl, jarvis, 'blazing', { duration: 0.15, position: reach })
    lightTo(tl, jarvis, 'normal', { duration: 0.35, position: reach + 0.2 })
    tl.to(partState(jarvis, 'mouth'), { scale: 1.3, duration: 0.15, yoyo: true, repeat: 1 }, reach)
    if (wide) {
      // its panel appears beside it (the certificates unfold at the end)
      if (i < 2) tl.fromTo(stops[i], { opacity: 0, x: -24 }, fadeIn, reach)
      else {
        tl.fromTo(q('cert-title'), { opacity: 0, x: 24 }, fadeIn, reach)
        certs.forEach((c, n) =>
          tl.fromTo(
            c,
            { opacity: 0, rotationX: -100, transformPerspective: 900, transformOrigin: '50% 0%' },
            { opacity: 1, rotationX: 0, duration: 0.6, ease: 'back.out(1.2)' },
            reach + 0.15 + n * 0.45,
          ),
        )
      }
    }
    T = reach + hold + (i === 2 ? 0.6 : 0)
  }

  // ── he zooms on, past the certificates ──
  if (link?.out && at) {
    poseTo(tl, jarvis, link.out.pose, { duration: 0.3, position: T })
    tl.to(mover, { ...at(link.out.from), duration: 0.8, ease: 'power2.in' }, T)
  } else {
    const end = () => feetTo(points()[3])
    tl.to(mover, { x: () => end().x + box.clientWidth, y: () => end().y - box.clientHeight * 0.7, duration: 0.8, ease: 'power2.in' }, T)
  }

  // ── for the whole scene: the hills drift (parallax) ──
  const total = tl.duration()
  tl.fromTo(q('hills-far'), { y: 0 }, { y: -8, duration: total, ease: 'none' }, 0)
  tl.fromTo(q('hills-near'), { y: 0, xPercent: 0 }, { y: -20, xPercent: -2, duration: total, ease: 'none' }, 0)

  // ── phones: the panels appear as they scroll in (the certificates unfold) ──
  if (!wide) {
    const reveal = (el: HTMLElement, from: gsap.TweenVars, to: gsap.TweenVars) =>
      gsap.fromTo(el, from, { ...to, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 68%', scrub: 0.7 } })
    stops.forEach((el) => reveal(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0 }))
    reveal(q('cert-title'), { opacity: 0, y: 20 }, { opacity: 1, y: 0 })
    certs.forEach((el) =>
      reveal(el, { opacity: 0, rotationX: -100, transformPerspective: 900, transformOrigin: '50% 0%' }, { opacity: 1, rotationX: 0 }),
    )
  }

  return () => {
    ScrollTrigger.removeEventListener('refreshInit', forget)
    ScrollTrigger.removeEventListener('refresh', placeMarks)
  }
}

export function TrailScene({ links }: { links?: { in?: LegName | null; out?: LegName | null } }) {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const build = (args: SceneBuildArgs) => (jarvisRef.current ? buildTrail(args, jarvisRef.current) : undefined)
  const pin = (stage: HTMLElement, mode: SceneMode) =>
    mode === 'desktop' ? stage : (stage.querySelector<HTMLElement>('[data-anim="theatre"]') ?? stage)
  // Reduced motion: the whole trail lit, Jarvis standing at its end.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, standing)
    applyLight(jarvisRef.current, 'normal')
  }
  const end = SMALL[3]

  return (
    <Scene
      id="education"
      labelledBy="education-title"
      sky="trail"
      desktopQuery={WIDE_QUERY}
      scroll={{ desktop: 1, mobile: 0.2 }}
      earlyStart={{ mobile: 0.6 }}
      pin={pin}
      build={build}
      reduced={reduced}
      links={links}
    >
      <div className={`contents ${geometry}`}>
        <div data-anim="theatre" className="relative h-[100svh] motion-reduce:h-auto wide:absolute wide:inset-0 wide:h-auto">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <Fireflies />
            <Hills />
          </div>

          <div className="relative z-30 flex justify-center px-4 pt-[4.5rem] motion-reduce:pt-16 wide:absolute wide:top-[4.5rem] wide:left-(--edge) wide:w-(--col-a) wide:justify-start wide:p-0">
            <HeadingPill id="education-title" kicker={text.kicker}>
              {text.heading}
            </HeadingPill>
          </div>

          {/* the trail and Jarvis (wide: the whole screen) */}
          <div
            data-anim="trail-box"
            aria-hidden="true"
            className="absolute inset-x-6 top-[12rem] bottom-8 motion-reduce:relative motion-reduce:inset-auto motion-reduce:mx-auto motion-reduce:mt-8 motion-reduce:mb-2 motion-reduce:h-72 motion-reduce:max-w-sm wide:inset-0"
          >
            <TrailMarks />
            <div
              data-anim="mover"
              className="pointer-events-none absolute aspect-[280/300] h-[22%] -translate-x-1/2 -translate-y-[96.7%] motion-reduce:h-[38%] wide:h-[18svh]"
              style={{ left: `${end.x}%`, top: `${end.y}%` }}
            >
              <Jarvis ref={jarvisRef} pose="standing" light="normal" className="h-full w-full overflow-visible" />
              <Bubble text={text.bubble} side="right" />
            </div>
          </div>
        </div>

        {/* the panels: real text, never under Jarvis */}
        <div className="relative z-20 mx-auto grid max-w-3xl gap-4 px-4 pt-6 pb-16 wide:static wide:block wide:max-w-none wide:p-0">
          <div
            data-anim="stop-col"
            className="grid gap-4 wide:absolute wide:bottom-[4%] wide:left-(--edge) wide:z-20 wide:flex wide:w-(--col-a) wide:flex-col-reverse wide:gap-3"
          >
            {STOPS.map((item) => (
              <div key={item.school} data-anim="stop">
                <EducationPanel item={item} />
              </div>
            ))}
          </div>
          <div data-anim="cert-col" className="grid gap-4 wide:absolute wide:top-[4.5rem] wide:right-(--edge) wide:z-20 wide:w-(--col-c) wide:gap-3">
            {/* a label, not a heading: each certificate below is an h3, like each school */}
            <p
              data-anim="cert-title"
              className="mt-4 justify-self-center rounded-xl border-2 border-white/15 bg-night px-4 py-1 font-display text-2xl font-bold text-white wide:mt-0 wide:justify-self-start wide:text-xl"
            >
              {text.certificationsHeading}
            </p>
            {resume.certifications.map((c) => (
              <div key={c.name} data-anim="cert">
                <CertificatePanel cert={c} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Scene>
  )
}
