// ─────────────────────────────────────────────────────────────
//  Scene 8, Sunrise: contact. The morning end of the night that
//  started in the workshop. The sky turns from dark to coral and
//  gold, the sun rises slowly behind the city, and the windows go
//  out. Jarvis flies in, lands on a rooftop and sits down; his light
//  dims as the sun comes up (normal → soft): he's done for the night.
//
//  The contact panel is there, readable and clickable, from the
//  first frame (the top-bar "Contact" link lands here).
//
//  Layouts:
//    wide: pinned screen. Panel on the left; city, sun and Jarvis behind
//      and to the right.
//    other screens with motion: no pin. Panel, then the city below it.
//    reduced motion: the same, still: sun up, Jarvis sitting, light soft.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import gsap from 'gsap'
import { Jarvis } from '../../components/jarvis/Jarvis'
import { applyLight, applyPose, followThroughTo, lightTo, partState, poseTo, rigJarvis } from '../../components/jarvis/animate'
import { POSES } from '../../components/jarvis/poses'
import { SECONDARY_PARTS } from '../../components/jarvis/rig'
import { resume } from '../../data/resume'
import { sunriseArt as s } from '../../data/theme'
import { ContactPanel, Footer, FOOTER_PILL } from '../../sections/Contact'
import { bubbleIn } from '../projects/anim'
import { Bubble } from '../HeadingPill'
import { FEET, type LegName } from '../links'
import { Scene, WIDE_QUERY, type SceneBuildArgs } from '../Scene'
import { skyLayer } from '../SkyStack'

const text = resume.scenes.sunrise
const { flying, standing, sitting } = POSES

// Jarvis's rooftop: a building in the near skyline, as a share of the width (x) and of the skyline's height (top).
const ROOF = { from: 800, to: 920, top: 40 } // viewBox units (1000 × 240)
const ROOF_X = (ROOF.from + ROOF.to) / 2 / 10 // % of the width
const NEAR_H = 24 // the near skyline's height, % of the art box
const ROOF_Y = 100 - NEAR_H + (ROOF.top / 240) * NEAR_H // % of the art box

/** Buildings for one skyline layer, from a seed: [x, width, top] in viewBox units. */
function buildings(seed: number, count: number, minTop: number, maxTop: number) {
  let v = seed
  const r = () => ((v = (v * 16807) % 2147483647) - 1) / 2147483646
  const out: [number, number, number][] = []
  let x = -10
  for (let i = 0; i < count && x < 1000; i++) {
    const w = 40 + r() * 70
    out.push([x, w, minTop + r() * (maxTop - minTop)])
    x += w + r() * 8
  }
  return out
}
const FAR = buildings(5, 30, 30, 150)
const NEAR = buildings(9, 30, 70, 170).filter(([x, w]) => x + w < ROOF.from - 4 || x > ROOF.to + 4)

/** Lit windows on a building: a small grid, every other one on. */
function Windows({ x, w, top, bottom }: { x: number; w: number; top: number; bottom: number }) {
  const cols = Math.max(1, Math.floor((w - 12) / 16))
  const rows = Math.max(1, Math.floor((bottom - top - 16) / 22))
  return (
    <>
      {Array.from({ length: rows * cols }, (_, i) => {
        const c = i % cols
        const rr = Math.floor(i / cols)
        if ((c * 7 + rr * 3 + Math.floor(x)) % 3 === 0) return null
        return <rect key={i} x={x + 8 + c * 16} y={top + 12 + rr * 22} width={7} height={10} rx={1.5} />
      })}
    </>
  )
}

function City() {
  return (
    <>
      <svg viewBox="0 0 1000 240" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[36%] w-full">
        {FAR.map(([x, w, top]) => (
          <rect key={x} x={x} y={top} width={w} height={240 - top} fill={s.skylineFar} />
        ))}
      </svg>
      <svg viewBox="0 0 1000 240" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full" style={{ height: `${NEAR_H}%` }}>
        {NEAR.map(([x, w, top]) => (
          <rect key={x} x={x} y={top} width={w} height={240 - top} fill={s.skylineNear} />
        ))}
        {/* his rooftop */}
        <rect x={ROOF.from} y={ROOF.top} width={ROOF.to - ROOF.from} height={240 - ROOF.top} fill={s.skylineNear} />
        <rect x={ROOF.from - 4} y={ROOF.top - 4} width={ROOF.to - ROOF.from + 8} height={6} rx={2} fill={s.roofEdge} />
        <g data-anim="windows" fill={s.window}>
          {NEAR.map(([x, w, top]) => (
            <Windows key={x} x={x} w={w} top={top} bottom={240} />
          ))}
          <Windows x={ROOF.from} w={ROOF.to - ROOF.from} top={ROOF.top + 8} bottom={240} />
        </g>
      </svg>
    </>
  )
}

function buildSunrise(args: SceneBuildArgs, jarvis: SVGSVGElement) {
  const { stage, tl, mode, link } = args
  const wide = mode === 'desktop'
  const q = (name: string) => stage.querySelector<HTMLElement>(`[data-anim="${name}"]`)!
  const mover = q('mover')
  // Centre his feet on the roof spot with GSAP's own xPercent / yPercent (the
  // same as the translate classes, which GSAP drops once it moves him)
  gsap.set(mover, { translate: 'none', xPercent: -50, yPercent: -FEET * 100 })
  const at = link?.carry({ mover, jarvis })

  rigJarvis(jarvis)
  applyPose(jarvis, flying)
  applyLight(jarvis, 'normal')
  gsap.set(mover, { transformOrigin: `50% ${FEET * 100}%` })

  // phones: no pin; the timeline runs while the section scrolls in, so it starts a little later
  const T0 = wide ? 0 : 0.6

  // ── he flies in and lands on the rooftop ──
  const off = () => ({ x: stage.clientWidth * 0.3, y: -window.innerHeight * 0.5 })
  tl.fromTo(
    mover,
    link?.in && at ? at(link.in.to) : { x: () => off().x, y: () => off().y, scale: 1 },
    { x: 0, y: 0, scale: 1, duration: 1, ease: 'power2.inOut' },
    T0,
  )
  const LAND = T0 + 1
  const body = partState(jarvis, 'body')!
  tl.to(body, { y: 10, scaleX: 1.1, scaleY: 0.86, duration: 0.12, ease: 'power2.out' }, LAND)
  poseTo(tl, jarvis, standing, { duration: 0.3, ease: 'back.out(2)', position: LAND + 0.12 })
  followThroughTo(tl, jarvis, standing, SECONDARY_PARTS, { duration: 0.5, position: LAND })
  // …and sits down: done for the night
  poseTo(tl, jarvis, sitting, { duration: 0.5, ease: 'power2.inOut', position: LAND + 0.5 })
  bubbleIn(tl, q('bubble'), LAND + 0.9, 1.4)
  lightTo(tl, jarvis, 'soft', { duration: 1.6, ease: 'power1.inOut', position: LAND + 1 })

  // ── the sunrise: sky, sun and windows, over the whole scene ──
  const END = LAND + 2.8
  tl.fromTo(skyLayer('sunrise'), { opacity: 0 }, { opacity: 1, duration: END, ease: 'power1.inOut' }, 0)
  tl.fromTo(q('sun'), { yPercent: 75 }, { yPercent: 0, duration: END, ease: 'power1.out' }, 0)
  tl.fromTo(q('windows'), { opacity: 1 }, { opacity: 0.2, duration: END * 0.6, ease: 'none' }, END * 0.4)
}

export function SunriseScene({ links }: { links?: { in?: LegName | null; out?: LegName | null } }) {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const build = (args: SceneBuildArgs) => {
    if (jarvisRef.current) buildSunrise(args, jarvisRef.current)
  }
  // Reduced motion: morning already; Jarvis sitting on his roof, light soft.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, sitting)
    applyLight(jarvisRef.current, 'soft')
  }

  return (
    <Scene
      id="contact"
      labelledBy="contact-title"
      sky="sunrise"
      desktopQuery={WIDE_QUERY}
      scroll={{ desktop: 0.5, mobile: 0 }}
      flowEnd="bottom bottom"
      build={build}
      reduced={reduced}
      links={links}
    >
      <div className="flex min-h-[100svh] flex-col [--edge:max(2rem,calc(50%-36rem))] wide:block">
        {/* the contact panel: there from the start, never covered */}
        <div className="relative z-20 mx-auto w-full max-w-2xl px-4 pt-[4.5rem] motion-reduce:pt-16 wide:absolute wide:top-[calc(50%-1rem)] wide:left-(--edge) wide:w-[min(36rem,50vw)] wide:max-w-none wide:-translate-y-1/2 wide:p-0">
          <ContactPanel />
        </div>

        {/* the city at sunrise (wide: the whole screen, behind the panel) */}
        <div aria-hidden="true" className="pointer-events-none relative mt-6 min-h-64 flex-1 overflow-hidden wide:absolute wide:inset-0 wide:mt-0">
          <div
            data-anim="sun"
            className="absolute bottom-[22%] left-[56%] aspect-square h-[min(74%,34svh,44vw)] rounded-full wide:left-[60%] wide:h-auto wide:w-[min(30vw,46svh)]"
            style={{
              background: `radial-gradient(circle, ${s.sunCore} 0 30%, ${s.sun} 52%, color-mix(in srgb, ${s.sunGlow} 55%, transparent) 64%, transparent 71%)`,
            }}
          />
          <City />
          <div
            data-anim="mover"
            className="absolute aspect-[280/300] h-[30%] -translate-x-1/2 -translate-y-[96.7%] wide:h-[17svh]"
            style={{ left: `${ROOF_X}%`, top: `${ROOF_Y}%` }}
          >
            <Jarvis ref={jarvisRef} pose="sitting" light="soft" className="h-full w-full overflow-visible" />
            <Bubble text={text.bubble} className="max-w-[11rem] md:max-w-[min(15rem,22vw)]" />
          </div>
        </div>

        {/* room for the footer line, which sits on top of this spot (the real <footer> is after <main>, in App.tsx) */}
        <div aria-hidden="true" className="invisible px-4 pt-4 pb-6 wide:hidden">
          <Footer className={FOOTER_PILL} />
        </div>
      </div>
    </Scene>
  )
}
