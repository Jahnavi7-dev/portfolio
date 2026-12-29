// ─────────────────────────────────────────────────────────────
//  The frame every project scene shares.
//
//  Three layouts, one set of elements:
//    wide (1024px+ wide, 680px+ tall, motion OK): the whole screen is
//      pinned. The project panel sits on the left; the art (a square box)
//      on the right. The panel is stacked above the art, so Jarvis can
//      never cover it.
//    other screens with motion (phones, short windows): only the art
//      ("theatre") is pinned; the panel follows below at full width.
//    reduced motion: no pin. A small, still picture of the finished
//      scene above the panel.
//
//  Inside the art box everything is placed in % of the box and sized in
//  container units (cqw), so the whole picture scales with the box.
//  The finished picture is each element's natural state; the timelines
//  animate from hidden to there.
// ─────────────────────────────────────────────────────────────

import type { ReactNode, Ref } from 'react'
import { Jarvis } from '../../components/jarvis/Jarvis'
import type { Project } from '../../data/resume'
import { ProjectPanel } from '../../sections/Projects'
import type { LegName } from '../links'
import { Scene, WIDE_QUERY, type SceneBuildArgs, type SceneMode } from '../Scene'

/**
 * Wide layout geometry, as CSS variables:
 *   --edge     the page margin (the content is at most 72rem wide)
 *   --panel-w  the project panel's width
 */
const geometry = '[--edge:max(2rem,calc(50%-36rem))] [--panel-w:min(30rem,42vw)]'

type ProjectSceneProps = {
  project: Project
  /** Optional heading above the panel (the "Projects" h2 on the first scene). */
  heading?: ReactNode
  scroll: Record<SceneMode, number>
  build: (args: SceneBuildArgs) => void | (() => void)
  reduced?: (stage: HTMLElement) => void
  /** The art, drawn inside the square art box (decorative: hidden from screen readers). */
  children: ReactNode
  /** Optional real text inside the art box, readable by screen readers too. */
  overlay?: ReactNode
  /** Wide screens: the legs Jarvis flies in on and out on. */
  links?: { in?: LegName | null; out?: LegName | null }
}

export function ProjectScene({ project, heading, scroll, build, reduced, children, overlay, links }: ProjectSceneProps) {
  const pin = (stage: HTMLElement, mode: SceneMode) =>
    mode === 'desktop' ? stage : (stage.querySelector<HTMLElement>('[data-anim="theatre"]') ?? stage)

  return (
    <Scene
      id={project.id}
      labelledBy={`${project.id}-title`}
      sky="violet"
      desktopQuery={WIDE_QUERY}
      scroll={scroll}
      pin={pin}
      build={build}
      reduced={reduced}
      links={links}
    >
      <div className={`contents ${geometry}`}>
        <div data-anim="theatre" className="relative h-[100svh] motion-reduce:h-auto wide:absolute wide:inset-0 wide:h-auto">
          {heading && (
            <div className="relative z-30 flex justify-center px-4 pt-[4.5rem] motion-reduce:pt-16 wide:absolute wide:top-[4.5rem] wide:left-(--edge) wide:w-(--panel-w) wide:justify-start wide:p-0">
              {heading}
            </div>
          )}

          {/* the art */}
          <div
            data-anim="art-area"
            className={`absolute inset-x-4 bottom-4 grid place-items-center [container-type:size] motion-reduce:static motion-reduce:mx-auto motion-reduce:mt-6 motion-reduce:block motion-reduce:w-full motion-reduce:max-w-sm motion-reduce:[container-type:normal] wide:top-[4.5rem] wide:right-(--edge) wide:left-[calc(var(--edge)+var(--panel-w)+2.5rem)] ${heading ? 'top-[10.5rem]' : 'top-[4.5rem]'}`}
          >
            <div data-anim="art" className="@container relative aspect-square w-[min(100cqw,100cqh)] motion-reduce:w-full">
              <div aria-hidden="true" className="absolute inset-0">
                {children}
              </div>
              {overlay}
            </div>
          </div>
        </div>

        {/* the project, in full, on a solid panel */}
        <div
          data-anim="panel"
          className={`relative z-20 mx-auto max-w-3xl px-4 pt-6 pb-16 wide:absolute wide:inset-y-0 wide:left-(--edge) wide:flex wide:w-(--panel-w) wide:max-w-none wide:flex-col wide:justify-center wide:px-0 wide:pb-4 ${heading ? 'wide:pt-[9.5rem]' : 'wide:pt-[4.5rem]'}`}
        >
          <ProjectPanel project={project} />
        </div>
      </div>
    </Scene>
  )
}

/**
 * Jarvis inside the art box: a box of his drawing's shape, placed by
 * `className` (left / top / height in %). `bubble` is his speech bubble.
 */
export function ArtJarvis({
  className,
  jarvisRef,
  bubble,
  bubbleSide = 'left',
  tints,
}: {
  className: string
  jarvisRef: Ref<SVGSVGElement | null>
  bubble?: string
  /** Which side of his head the bubble sits on. */
  bubbleSide?: 'left' | 'right'
  tints?: readonly string[]
}) {
  return (
    <div data-anim="mover" className={`pointer-events-none absolute aspect-[280/300] ${className}`}>
      <Jarvis ref={jarvisRef} pose="standing" light="normal" tints={tints} className="h-full w-full overflow-visible" />
      {bubble && (
        <div
          data-anim="bubble"
          className={`absolute bottom-[88%] w-max ${bubbleSide === 'left' ? 'right-[62%]' : 'left-[62%]'} max-w-[44cqw] rounded-2xl border-2 border-ink bg-paper px-[1.2em] py-[0.5em] font-display text-[clamp(13px,2.8cqw,19px)] leading-snug font-semibold text-ink opacity-0 shadow-[3px_3px_0_0_rgba(0,0,0,0.45)] motion-reduce:hidden`}
        >
          {bubble}
          {/* tail, pointing down at his head */}
          <span className={`absolute -bottom-[9px] h-4 w-4 rotate-45 border-r-2 border-b-2 border-ink bg-paper ${bubbleSide === 'left' ? 'right-[18%]' : 'left-[18%]'}`} />
        </div>
      )}
    </div>
  )
}

/** The "Projects" heading pill (on the first scene). */
export function ProjectsHeading() {
  return (
    <div className="rounded-2xl border-2 border-white/15 bg-night px-6 py-2 text-center wide:py-1.5 wide:text-left">
      <p className="font-display text-sm font-semibold tracking-widest text-glow uppercase">What I've built</p>
      <h2 id="projects-title" className="font-display text-4xl font-bold text-white sm:text-5xl wide:text-3xl">
        Projects
      </h2>
    </div>
  )
}
