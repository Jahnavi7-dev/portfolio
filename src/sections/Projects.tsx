import { resume, type Project } from '../data/resume'
import { Panel } from '../components/Panel'
import { ButtonLink } from '../components/Button'

export type ProjectData = (typeof resume.projects)[number] & Project

/**
 * One project on a solid panel: category, title (an h3), every bullet and the
 * GitHub link, all from resume.ts. The project scenes (src/scenes/projects)
 * place it. In their pinned two-column layout (`wide:`) it is a touch more
 * compact so the longest one fits one screen.
 */
export function ProjectPanel({ project: p }: { project: ProjectData }) {
  return (
    <Panel className="wide:p-6">
      <article aria-labelledby={`${p.id}-title`}>
        <p className="font-display text-sm font-semibold uppercase tracking-widest text-tangerine-dark">{p.category}</p>
        <h3 id={`${p.id}-title`} className="mt-1 font-display text-2xl font-bold sm:text-3xl wide:text-2xl">
          {p.title}
        </h3>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed sm:text-lg wide:mt-3 wide:space-y-1.5 wide:text-base">
          {p.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <div className="mt-5 wide:mt-4">
          <ButtonLink href={p.repo} external variant="secondary">
            View code on GitHub
          </ButtonLink>
        </div>
      </article>
    </Panel>
  )
}
