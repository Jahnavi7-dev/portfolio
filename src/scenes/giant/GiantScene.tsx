// ─────────────────────────────────────────────────────────────
//  Scene 2, Giant mode: the Skills section as a scroll scene.
//
//  Three layouts, one set of elements:
//    giant (wide and tall screens, motion OK): the whole section is
//      one pinned screen. The five skill groups sit in a grid over
//      the art; the grid's sixth cell is an empty slot Jarvis shrinks
//      into at the end, so he never covers a panel.
//    other screens with motion (phones, short windows): only the top
//      "theatre" with Jarvis is pinned; the groups follow below as
//      normal stacked panels that scroll naturally.
//    reduced motion: no art, no pin. Heading with a small standing
//      Jarvis beside it, then the groups.
//
//  The heading, every group heading and every chip are real text in
//  the DOM from the start. The art is aria-hidden.
// ─────────────────────────────────────────────────────────────

import { useRef, type CSSProperties } from 'react'
import { Jarvis } from '../../components/jarvis/Jarvis'
import { resume } from '../../data/resume'
import { sky, stormArt } from '../../data/theme'
import { SkillGroup } from '../../sections/Skills'
import { Scene, type SceneBuildArgs, type SceneMode } from '../Scene'
import { Crack, DizzyStars, Ground, StormClouds } from './StormArt'
import { buildGiant } from './timeline'

/**
 * Same screens as the `giant:` variant in src/index.css. Keep the two in step.
 * The heights are what the final grid needs: about 670px at 1024px wide
 * (3 columns), about 820px at 768px wide (2 columns).
 */
export const GIANT_QUERY =
  '(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference), ' +
  '(min-width: 768px) and (min-height: 860px) and (prefers-reduced-motion: no-preference)'

/**
 * Sizes, as CSS variables:
 *   --ground  how far the ground's edge is above the bottom of the theatre
 *   --gh/--gw the giant Jarvis box. He's drawn at this size and scaled DOWN
 *             when small, so the SVG stays crisp at full size.
 * Giant layout: about 92% of the screen height (his figure is ~81%).
 * Elsewhere: as wide as the screen allows.
 */
const theatreSizes =
  '[--ground:5svh] [--gh:min(86svh,calc(95vw*300/280))] giant:[--gh:min(92svh,calc(100vw*300/280))] [--gw:calc(var(--gh)*280/300)]'

const moverStyle: CSSProperties = {
  width: 'var(--gw)',
  height: 'var(--gh)',
  left: 'calc(50% - var(--gw) / 2)',
  // his feet sit 3.3% above the bottom of his drawing
  bottom: 'calc(var(--ground) - var(--gh) * 0.0333)',
}

export function GiantScene() {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const text = resume.scenes.giant

  const build = (args: SceneBuildArgs) => (jarvisRef.current ? buildGiant({ ...args, jarvis: jarvisRef.current }) : undefined)
  // Desktop pins the whole screen; elsewhere only the theatre, so the groups scroll naturally.
  const pin = (stage: HTMLElement, mode: SceneMode) =>
    mode === 'desktop' ? stage : (stage.querySelector<HTMLElement>('[data-anim="theatre"]') ?? stage)

  return (
    <Scene
      id="skills"
      labelledBy="skills-title"
      sky="violet"
      desktopQuery={GIANT_QUERY}
      scroll={{ desktop: 2.6, mobile: 0.9 }}
      pin={pin}
      build={build}
      links={{ in: 'speech-emotion>skills', out: 'skills>education' }}
    >
      {/* the storm rolls in over the violet sky (already there with reduced motion) */}
      <div
        data-anim="storm"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 motion-reduce:opacity-100"
        style={{ background: `linear-gradient(180deg, ${sky.storm[0]}, ${sky.storm[1]})` }}
      />

      <div data-anim="theatre" className={`relative h-[100svh] motion-reduce:h-auto giant:absolute giant:inset-0 giant:h-auto ${theatreSizes}`}>
        {/* the art */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
          <StormClouds />
          {/* everything on the ground shakes together at the impact */}
          <div data-anim="shake" className="absolute inset-0">
            <Ground />
            <Crack />
            <div data-anim="mover" className="absolute" style={moverStyle}>
              <Jarvis ref={jarvisRef} pose="standing" light="normal" className="h-full w-full overflow-visible" />
              <DizzyStars />
              {/* only in the giant layout, where he's full size while it shows */}
              <div
                data-anim="bubble"
                className="absolute top-[22%] right-[78%] hidden w-max max-w-[15rem] rounded-2xl border-2 border-ink bg-paper px-4 py-2 font-display text-xl font-semibold text-ink opacity-0 shadow-[3px_3px_0_0_rgba(0,0,0,0.45)] giant:block"
              >
                {text.bubble}
                {/* tail, pointing at his head */}
                <span className="absolute top-1/2 -right-[9px] h-4 w-4 -translate-y-1/2 rotate-45 border-t-2 border-r-2 border-ink bg-paper" />
              </div>
            </div>
          </div>
          <div data-anim="flash" className="absolute inset-0 opacity-0" style={{ background: stormArt.flash }} />
        </div>

        {/* the heading, on a solid pill so it stays readable over the art */}
        <div className="relative z-30 flex items-center justify-center gap-4 px-4 pt-[4.5rem] motion-reduce:pt-16 motion-reduce:pb-8">
          <div className="rounded-2xl border-2 border-white/15 bg-night px-6 py-2 text-center giant:py-1.5">
            <p className="font-display text-sm font-semibold tracking-widest text-glow uppercase">Toolbox</p>
            <h2 id="skills-title" className="font-display text-4xl font-bold text-white sm:text-5xl giant:text-3xl">
              Skills
            </h2>
          </div>
          {/* reduced motion only: Jarvis standing beside the heading */}
          <div aria-hidden="true" className="hidden w-20 shrink-0 motion-reduce:block sm:w-24">
            <Jarvis pose="standing" light="normal" idle={false} className="h-auto w-full overflow-visible" />
          </div>
        </div>
      </div>

      {/* the skill groups, in resume order */}
      <div
        data-anim="groups"
        className="relative z-20 mx-auto max-w-5xl px-4 pt-4 pb-16 giant:absolute giant:inset-x-0 giant:top-[9.5rem] giant:bottom-3 giant:max-w-6xl giant:px-8 giant:pt-0 giant:pb-0 motion-reduce:pt-0"
      >
        <div className="grid gap-6 md:grid-cols-2 giant:h-full giant:content-center giant:gap-3 giant:lg:grid-cols-3">
          {/* earlier groups stack higher, so chips still waiting in the air pass behind landed panels */}
          {resume.skills.map((g, i) => (
            <SkillGroup key={g.name} group={g} layer={resume.skills.length - i} />
          ))}
          {/* where Jarvis ends up: the empty sixth cell */}
          <div data-anim="jarvis-slot" aria-hidden="true" className="hidden min-h-40 giant:block" />
        </div>
      </div>
    </Scene>
  )
}
