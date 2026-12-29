import type { CSSProperties } from 'react'
import { resume } from '../data/resume'
import { chipColors, fallbackIcon, skillIcons } from '../data/skillIcons'
import { panelSurface } from '../components/Panel'

/** The chip's icon: a brand logo (simple-icons) or a generic icon (lucide). Decorative. */
export function SkillIconGlyph({ skill }: { skill: string }) {
  const s = skillIcons[skill] ?? fallbackIcon
  if (s.kind === 'brand') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="size-[1.1em] shrink-0" fill="currentColor">
        <path d={s.icon.path} />
      </svg>
    )
  }
  const Icon = s.icon
  return <Icon aria-hidden="true" focusable="false" className="size-[1.1em] shrink-0" strokeWidth={2.4} />
}

/**
 * One skill. Default: ink icon on white, as before.
 * On hover (devices that can hover): fills with the skill's colour, text and
 * icon switch to ink or white for contrast, and it lifts 2px (not with reduced motion).
 * Scenes move the <li> (data-anim="chip"); the visible chip is the inner span,
 * so the hover lift never fights a GSAP transform.
 * In the pinned skills scene (`giant:`) it is a touch more compact, so all five groups fit one screen.
 */
export function SkillChip({ skill }: { skill: string }) {
  const { bg, fg } = chipColors(skill)
  const style = { '--chip-bg': bg, '--chip-fg': fg } as CSSProperties
  return (
    <li data-anim="chip" style={style} className="flex max-w-full">
      <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1 text-base font-bold text-ink transition-[translate,background-color,border-color,color] duration-150 ease-out hover:border-(--chip-bg) hover:bg-(--chip-bg) hover:text-(--chip-fg) motion-safe:hover:-translate-y-0.5 giant:gap-1 giant:px-2.5 giant:py-0.5 giant:text-[15px]">
        <SkillIconGlyph skill={skill} />
        <span className="min-w-0">{skill}</span>
      </span>
    </li>
  )
}

export type SkillGroupData = (typeof resume.skills)[number]

/**
 * One group of skills on a solid panel. The panel's paper is a separate layer
 * (data-anim="group-bg") so a scene can bring it in on its own, while the
 * chips fly in from elsewhere. Once in place it looks exactly like a Panel.
 * `layer` stacks groups: a higher one sits above the chips of lower ones.
 */
export function SkillGroup({ group, layer }: { group: SkillGroupData; layer?: number }) {
  return (
    <div data-anim="group" className="relative" style={layer === undefined ? undefined : { zIndex: layer }}>
      <div data-anim="group-bg" aria-hidden="true" className={`absolute inset-0 ${panelSurface}`} />
      <div className="relative p-6 text-ink sm:p-8 giant:p-4">
        <h3 data-anim="group-title" className="font-display text-xl font-bold sm:text-2xl giant:text-lg">
          {group.name}
        </h3>
        <ul className="mt-4 flex flex-wrap gap-2 giant:mt-2.5 giant:gap-1.5">
          {group.items.map((s) => (
            <SkillChip key={s} skill={s} />
          ))}
        </ul>
      </div>
    </div>
  )
}
