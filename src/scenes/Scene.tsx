// ─────────────────────────────────────────────────────────────
//  Scene: the wrapper every scroll scene uses.
//
//  - Pins its stage and ties one GSAP timeline to scroll (scrub),
//    so scrolling back up plays the scene in reverse.
//  - Three gsap.matchMedia branches:
//      desktop  (768px and wider)  → the full scene
//      mobile   (up to 767px)      → a simpler, shorter scene
//      reduced  (prefers-reduced-motion) → no pin, no scrub, static
//    A scene can give its own desktop query (see `desktopQuery`);
//    every other motion-friendly screen then gets the mobile branch.
//  - Native scrolling only: no smooth-scroll library, no snapping.
//  - Wide screens: Jarvis flies from scene to scene (see links.ts).
//    The timeline then also runs while the scene slides in (before the
//    pin) and while it slides away (after it), at the same pace.
//  - A scene can skip the pin on phones (scroll 0): its timeline then
//    plays while it scrolls through the screen.
//  - The sky behind every scene is one fixed layer (SkyStack). A scene's
//    own sky is only drawn with reduced motion.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Sky, type SkyName } from './Sky'
import { LEGS, addLeg, placer, type Leg, type LegName, type Spot, type Traveller } from './links'

gsap.registerPlugin(ScrollTrigger, useGSAP)
// Phones resize the viewport when the address bar hides; don't recalculate on that.
ScrollTrigger.config({ ignoreMobileResize: true })

export type SceneMode = 'desktop' | 'mobile'

export const SCENE_QUERIES = {
  desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767.98px) and (prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
}

/**
 * Wide screens, where the scenes are full-screen and pinned, and Jarvis
 * flies from scene to scene. Same as the `wide:` variant in src/index.css.
 */
export const WIDE_QUERY = '(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)'

/** Linking to the scenes before and after (wide screens only). */
export type LinkKit = {
  /** The leg that brings Jarvis in: start the scene with him at `in.to`, in `in.pose`. */
  in: Leg | null
  /** The leg that takes him on: end the scene with him at `out.from`, in `out.pose`. */
  out: Leg | null
  /**
   * Say which element carries Jarvis (once, in build). Returns `at(spot)`:
   * the mover's x / y / scale that put his feet on that spot of the screen.
   */
  carry: (t: Traveller) => (spot: Spot) => { x: () => number; y: () => number; scale: () => number }
}

export type SceneBuildArgs = {
  /** The pinned stage element. Query your art inside it. */
  stage: HTMLElement
  /** The scroll-scrubbed timeline. Add tweens; scrolling plays it. */
  tl: gsap.core.Timeline
  mode: SceneMode
  /** Wide screens only: the legs to the scenes before and after. */
  link: LinkKit | null
}

/** Where an element sits inside `ancestor`, from layout (ignores transforms). */
export function offsetIn(el: HTMLElement, ancestor: HTMLElement) {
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

type SceneProps = {
  id: string
  labelledBy: string
  sky: SkyName
  /**
   * Extra scroll while pinned, in viewport heights (2 → the scene takes about 300vh).
   * 0 → no pin: the timeline plays while the scene scrolls through the screen.
   */
  scroll: Record<SceneMode, number>
  /** Wide screens: the legs Jarvis flies in on and out on. */
  links?: { in?: LegName | null; out?: LegName | null }
  /**
   * Without a pin (scroll 0): where the timeline ends. Default "bottom top":
   * it plays from the scene's top entering the screen to its bottom leaving.
   * The last scene uses "bottom bottom" (the page ends there).
   */
  flowEnd?: string
  /**
   * Pinned, not linked: start the timeline early, while the pinned part
   * is still coming up the screen: when its top reaches this fraction of
   * the screen (0.6 → 60% down). The pinned part must sit at the scene's top.
   * Default: start at the pin.
   */
  earlyStart?: Partial<Record<SceneMode, number>>
  /**
   * Fill the timeline. Runs again if the visitor crosses a breakpoint.
   * May return a cleanup function, run when the branch is undone.
   */
  build: (args: SceneBuildArgs) => void | (() => void)
  /** Optional media query for the full scene, instead of "768px and wider". */
  desktopQuery?: string
  /** Optional element to pin (and to measure the scroll from). Default: the whole stage. */
  pin?: (stage: HTMLElement, mode: SceneMode) => HTMLElement
  /** Optional static setup for reduced motion (undone automatically if that changes). */
  reduced?: (stage: HTMLElement) => void
  children: ReactNode
}

/** Is the element fully on screen (below the top bar) and opaque right now? */
function readableNow(el: HTMLElement) {
  const b = el.getBoundingClientRect()
  const bar = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
  if (b.width === 0 || b.top < bar || b.bottom > window.innerHeight) return false
  for (let n: HTMLElement | null = el; n; n = n.parentElement) if (parseFloat(getComputedStyle(n).opacity) < 0.95) return false
  return true
}

/** Scrolls instantly (the page's smooth scrolling is for clicked links only). */
function jumpTo(y: number) {
  const root = document.documentElement
  const before = root.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  window.scrollTo(0, Math.max(0, Math.round(y)))
  root.style.scrollBehavior = before
}

/**
 * When something inside `section` gets keyboard focus but the scene hasn't
 * revealed it yet (faded, still flying in, or off screen), scroll to where it
 * is shown: `shownAt(el)` (the end of the pin, where every panel is out) or,
 * if that gives null, with the element in the middle of the screen. Then let
 * every scrubbed animation catch up at once. Returns the undo.
 */
function revealOnFocus(section: HTMLElement, shownAt: (el: HTMLElement) => number | null) {
  let frame = 0
  const onFocus = (e: FocusEvent) => {
    const el = e.target as HTMLElement
    cancelAnimationFrame(frame)
    // a frame later: the browser has scrolled the element into view by then
    frame = requestAnimationFrame(() => {
      if (document.activeElement !== el || readableNow(el)) return
      const y = shownAt(el)
      if (y !== null) jumpTo(y)
      else {
        const b = el.getBoundingClientRect()
        jumpTo(window.scrollY + b.top + b.height / 2 - window.innerHeight / 2)
      }
      ScrollTrigger.update()
      for (const st of ScrollTrigger.getAll()) st.getTween()?.progress(1)
      // last resort: whatever still fades it, show it
      if (!readableNow(el)) {
        for (let n: HTMLElement | null = el; n && n !== section; n = n.parentElement) {
          if (parseFloat(getComputedStyle(n).opacity) < 0.95) gsap.set(n, { opacity: 1 })
        }
      }
    })
  }
  section.addEventListener('focusin', onFocus)
  return () => {
    cancelAnimationFrame(frame)
    section.removeEventListener('focusin', onFocus)
  }
}

/**
 * Runs a scene's setup in a task of its own, after the page has hydrated.
 * Setups run in the order they were asked for (top of the page first), so
 * pins above are in place before the scenes below measure; and no single
 * long task blocks the page while all of them are made. Returns the undo
 * (which also cancels a setup that hasn't run yet).
 */
export function setUpLater(setup: () => gsap.MatchMedia) {
  let mm: gsap.MatchMedia | null = null
  const timer = setTimeout(() => {
    mm = setup()
  })
  return () => {
    clearTimeout(timer)
    mm?.revert()
  }
}

export function Scene({ id, labelledBy, sky, scroll, build, desktopQuery, pin, reduced, links, flowEnd = 'bottom top', earlyStart, children }: SceneProps) {
  const stageRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const stage = stageRef.current
      if (!stage) return
      const queries = {
        ...(desktopQuery
          ? { desktop: desktopQuery, mobile: '(prefers-reduced-motion: no-preference)', reduced: SCENE_QUERIES.reduced }
          : SCENE_QUERIES),
        wide: WIDE_QUERY,
      }
      // The animated elements' own inline styles (from React), before any animation
      let original: Map<HTMLElement, string | null> | null = null
      return setUpLater(() => {
        const mm = gsap.matchMedia()
        mm.add(queries, (ctx) => {
          const c = ctx.conditions as Record<keyof typeof queries, boolean>
          // Each time the setting changes (reduced motion on/off, a breakpoint), the
          // old animations are undone, but not what scroll callbacks set along the
          // way (Jarvis's flight legs, the trail). Start every setup from the
          // plain page: GSAP's cached transforms cleared, React's styles back.
          const animated = [...stage.querySelectorAll<HTMLElement>('[data-anim]')]
          if (!original) original = new Map(animated.map((el) => [el, el.getAttribute('style')]))
          else {
            gsap.set(animated, { clearProps: 'transform,translate,rotate,scale,opacity,visibility' })
            for (const [el, style] of original) {
              if (style === null) el.removeAttribute('style')
              else el.setAttribute('style', style)
            }
          }
          if (c.reduced) {
            reduced?.(stage)
            return
          }
          const mode: SceneMode = c.desktop ? 'desktop' : 'mobile'
          const pinned = pin?.(stage, mode) ?? stage
          const pinFor = scroll[mode]
          const vh = () => window.innerHeight

          // Linked to its neighbours? (wide screens, pinned scenes only)
          const legIn = c.wide && pinFor > 0 && links?.in ? LEGS[links.in] : null
          const legOut = c.wide && pinFor > 0 && links?.out ? LEGS[links.out] : null
          const carried: { t: Traveller | null } = { t: null }
          const link: LinkKit | null =
            legIn || legOut
              ? {
                  in: legIn,
                  out: legOut,
                  carry: (t) => {
                    carried.t = t
                    const place = placer(stage, t)
                    return (spot) => ({ x: () => place(spot).x, y: () => place(spot).y, scale: () => place(spot).scale })
                  },
                }
              : null

          const before = legIn ? 1 : 0 // screens of scroll before the pin
          const after = legOut ? 1 : 0 // and after it
          const early = before ? 0 : (earlyStart?.[mode] ?? 0) // screens of scroll before the pin, unlinked
          const split = before + after + early > 0
          // Linked or early: the pin is its own trigger, and the timeline (which
          // runs longer than the pin) is measured from the section. GSAP measures an
          // element another trigger pins from after its pin, so not from that.
          // Not linked: one trigger pins and scrubs, measured from the pinned part.
          const pinTrigger =
            pinFor > 0 && split
              ? ScrollTrigger.create({ trigger: pinned, start: 'top top', end: () => `+=${Math.round(vh() * pinFor)}`, pin: pinned, invalidateOnRefresh: true })
              : null
          const section = stage.parentElement ?? stage
          const tl = gsap.timeline({
            defaults: { ease: 'power2.inOut' },
            scrollTrigger:
              pinFor > 0 && split
                ? {
                    trigger: section,
                    start: before ? 'top bottom' : early ? `top ${Math.round(early * 100)}%` : 'top top',
                    end: () => `+=${Math.round(vh() * (before + early + pinFor + after))}`,
                    scrub: 0.7,
                    invalidateOnRefresh: true,
                  }
                : pinFor > 0
                  ? { trigger: pinned, start: 'top top', end: () => `+=${Math.round(vh() * pinFor)}`, pin: pinned, scrub: 0.7, invalidateOnRefresh: true }
                  : { trigger: section, start: 'top bottom', end: flowEnd, scrub: 0.7, invalidateOnRefresh: true },
          })
          const cleanup = build({ stage, tl, mode, link })
          // Jarvis is in his start pose now: show him (see scenes.css)
          document.documentElement.classList.add('scenes-ready')

          // The legs take as long, per screen of scroll, as the pinned part.
          if (before || after) {
            const core = tl.duration()
            const leg = core / pinFor
            const t = carried.t
            if (before) {
              tl.shiftChildren(leg, true)
              if (t) addLeg(tl, stage, t, legIn!, 'in', 0, leg)
              else tl.to({}, { duration: leg }, 0)
            }
            const tail = before * leg + core
            if (after) {
              if (t) addLeg(tl, stage, t, legOut!, 'out', tail, leg)
              else tl.to({}, { duration: leg }, tail)
            }
          }
          // Keyboard: never leave focus on a link the scene hasn't revealed yet
          const pinnedRange = pinTrigger ?? (pinFor > 0 ? tl.scrollTrigger! : null)
          const unfocus = revealOnFocus(section, (el) => (pinnedRange && pinned.contains(el) ? pinnedRange.end - 1 : null))
          return () => {
            unfocus()
            if (typeof cleanup === 'function') cleanup()
          }
        })
        return mm
      })
    },
    { scope: stageRef },
  )

  useSettleLayout()

  // pause the idle loops (stars, fireflies, blinking) while the scene is off screen (scenes.css)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const io = new IntersectionObserver(([e]) => stage.toggleAttribute('data-offscreen', !e.isIntersecting), { rootMargin: '100px 0px' })
    io.observe(stage)
    return () => io.disconnect()
  }, [])

  return (
    <section id={id} aria-labelledby={labelledBy} className="relative wide:scroll-mt-[-4.5rem]">
      {/* wide: links land exactly where the pin starts, the scene's first frame (cancels the top bar's scroll-padding) */}
      <div ref={stageRef} className="relative min-h-[100svh] overflow-hidden">
        {/* with motion, the fixed SkyStack behind the page is the sky */}
        <Sky name={sky} className="motion-safe:hidden" />
        {children}
      </div>
    </section>
  )
}

let settling: Promise<void> | null = null

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

/**
 * Pinned scenes add scroll space, and web fonts change text heights.
 * Once per page load, after fonts AND the page itself have loaded:
 * recalculate every ScrollTrigger, then re-jump to a #section in the URL
 * so links like /#education land in the right place.
 *
 * The jump is instant (smooth scrolling off for that one jump). The
 * browser's own smooth scroll to the #section can be cut short halfway
 * by a ScrollTrigger refresh, leaving the page stranded mid-way.
 */
function settleLayout() {
  settling ??= (async () => {
    // after every scene's setup (setUpLater): timers run in the order they were set
    await new Promise((r) => setTimeout(r))
    const loaded =
      document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }))
    await Promise.all([document.fonts?.ready ?? Promise.resolve(), loaded])
    // let ScrollTrigger's own on-load refresh go first
    await nextFrame()
    await nextFrame()
    ScrollTrigger.refresh()
    const hash = window.location.hash
    if (!hash || hash === '#top' || hash === '#poses') return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!target) return
    const root = document.documentElement
    const before = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    target.scrollIntoView({ behavior: 'instant' })
    await nextFrame()
    root.style.scrollBehavior = before
  })()
  return settling
}

function useSettleLayout() {
  useEffect(() => {
    settleLayout()
  }, [])
}
