// The card for one pick in the "When I'm not coding" scene (src/scenes/fan). Text only, by design.
import { panelSurface } from '../components/Panel'
import { resume, type MarvelPick } from '../data/resume'

/** The scene only shows once every pick has a title and a "why" line. */
export const marvelReady = () => {
  const { picks } = resume.marvel
  return picks.length > 0 && picks.every((p) => p.title.trim() && p.why.trim())
}

export function PickCard({ pick }: { pick: MarvelPick }) {
  return (
    <article className={`${panelSurface} flex h-full items-start gap-4 p-5 text-ink`}>
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-ink bg-glow font-display text-2xl font-bold"
      >
        {pick.rank}
      </span>
      <div>
        <h3 className="font-display text-xl leading-tight font-bold">
          <span className="sr-only">Number {pick.rank}: </span>
          {pick.title}
        </h3>
        <p className="mt-1.5 text-base leading-snug">{pick.why}</p>
      </div>
    </article>
  )
}
