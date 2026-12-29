// ─────────────────────────────────────────────────────────────
//  Scene 1, Assembly: the intro. Replaces the old hero.
//  Layout:
//    wide (1024px+): name panel on the left, the room on the right.
//    narrower:       name panel on top, the room in a box below it
//                    (the box clips Jarvis, so he never covers text).
//  Everything inside the room is decorative and aria-hidden.
// ─────────────────────────────────────────────────────────────

import { useRef } from 'react'
import { Jarvis } from '../../components/jarvis/Jarvis'
import { applyLight, applyPose, rigJarvis } from '../../components/jarvis/animate'
import { jarvis as jarvisColors, room } from '../../data/theme'
import { resume } from '../../data/resume'
import { HeroPanel } from '../../sections/Hero'
import { Scene, type SceneBuildArgs } from '../Scene'
import { Bench, Laptop, RoomWindow } from './RoomArt'
import { buildAssembly } from './timeline'

export function AssemblyScene() {
  const jarvisRef = useRef<SVGSVGElement>(null)
  const text = resume.scenes.assembly

  const build = (args: SceneBuildArgs) => {
    if (jarvisRef.current) buildAssembly({ ...args, jarvis: jarvisRef.current })
  }
  // Reduced motion: no pin, no scrub. He just stands there, lit and proud.
  const reduced = () => {
    if (!jarvisRef.current) return
    rigJarvis(jarvisRef.current)
    applyPose(jarvisRef.current, 'standing')
    applyLight(jarvisRef.current, 'normal')
  }

  return (
    <Scene id="top" labelledBy="hero-title" sky="midnight" scroll={{ desktop: 2, mobile: 0.5 }} build={build} reduced={reduced} links={{ out: 'top>trackly' }}>
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col px-4 pt-[4.5rem] pb-4 md:px-8 lg:flex-row lg:items-stretch lg:gap-10 lg:pt-0 lg:pb-0">
        {/* the name panel: always on top of the art, never covered */}
        <div className="relative z-20 flex items-center lg:w-[46%] lg:shrink-0 lg:pt-14">
          <div data-anim="panel" className="relative w-full">
            <div
              data-anim="panel-glow"
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-glow/45 opacity-0 blur-2xl"
            />
            <HeroPanel className="relative" />
          </div>
        </div>

        {/* the room */}
        <div
          data-anim="room"
          aria-hidden="true"
          className="relative mt-4 min-h-[260px] flex-1 overflow-hidden rounded-[2rem] border-2 border-white/10 lg:mt-20 lg:mb-8 lg:overflow-visible"
        >
          {/* walls, window, bench and laptop, clipped to the rounded box */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[calc(2rem-2px)]"
            style={{ background: `linear-gradient(180deg, ${room.wall[0]}, ${room.wall[1]})` }}
          >
            <div className="absolute inset-x-0 top-[6%] flex h-[52%] justify-center">
              <RoomWindow className="h-full w-auto max-w-[88%]" />
            </div>
            <Bench className="absolute inset-x-0 bottom-0 h-[24%] w-full" />
            <div className="absolute bottom-[21.5%] left-[3%] w-[30%] max-w-[190px]">
              <Laptop className="block h-auto w-full" />
            </div>
          </div>

          {/* Jarvis. The mover carries him (and his trail and bubble) away at the end. */}
          <div data-anim="mover" className="absolute bottom-[24%] left-[40%] aspect-[280/300] h-[72%] lg:left-[29%] lg:h-[62%]">
            <div
              data-anim="trail"
              className="absolute top-[55%] left-1/2 h-[110%] w-[16%] -translate-x-1/2 rounded-full opacity-0 blur-[2px]"
              style={{ background: `linear-gradient(180deg, ${jarvisColors.glowCore}, ${jarvisColors.glow} 40%, transparent)` }}
            />
            {/* his feet sit 3.3% above the bottom of his drawing: nudge them onto the bench */}
            <div className="relative h-full w-full translate-y-[5%]">
              <Jarvis ref={jarvisRef} pose="pile" light="off" className="h-full w-full overflow-visible" />
            </div>
            <div
              data-anim="bubble"
              className="absolute top-[2%] right-[74%] hidden w-max max-w-[13rem] rounded-2xl border-2 border-ink bg-paper px-4 py-2 font-display text-lg font-semibold text-ink opacity-0 shadow-[3px_3px_0_0_rgba(0,0,0,0.45)] lg:block"
            >
              {text.bubble}
              {/* tail, pointing at his head */}
              <span className="absolute top-1/2 -right-[9px] h-4 w-4 -translate-y-1/2 rotate-45 border-t-2 border-r-2 border-ink bg-paper" />
            </div>
          </div>

          {/* the laptop screen's light falling on his parts */}
          <div
            data-anim="laptop-glow"
            className="pointer-events-none absolute bottom-[21%] left-[4%] h-[50%] w-[66%] mix-blend-screen"
            style={{ background: `radial-gradient(ellipse at 12% 78%, color-mix(in srgb, ${room.screen} 50%, transparent), transparent 68%)` }}
          />
        </div>
      </div>

      {/* scroll hint: fades once scrolling starts; not shown with reduced motion */}
      <div data-anim="hint" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center motion-reduce:hidden">
        <p className="flex items-center gap-2 rounded-full border border-white/25 bg-night/85 px-4 py-1.5 font-display text-sm font-semibold text-white">
          {text.hint}
          <span aria-hidden="true" className="scene-hint-bob inline-block">↓</span>
        </p>
      </div>
    </Scene>
  )
}
