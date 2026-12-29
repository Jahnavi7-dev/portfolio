import { resume } from '../data/resume'
import { ButtonLink } from '../components/Button'
import { Panel } from '../components/Panel'

/**
 * The name panel: location, name (the page's h1), tagline and buttons.
 * The Assembly scene (src/scenes/assembly) places it and provides the
 * surrounding <section id="top">.
 */
export function HeroPanel({ className = '' }: { className?: string }) {
  return (
    <Panel className={`text-center ${className}`}>
      <p className="font-display text-sm font-semibold uppercase tracking-widest text-mint-dark">
        {resume.location}
      </p>
      <h1 id="hero-title" className="mt-2 font-display text-[2.5rem] font-bold leading-tight sm:text-6xl">
        {resume.name}
      </h1>
      <p className="mt-3 text-lg text-ink-soft sm:text-xl">{resume.tagline}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="#projects" variant="primary">See my projects</ButtonLink>
        <ButtonLink href={resume.resumeHref} variant="secondary" external>Resume (PDF)</ButtonLink>
        <ButtonLink href="#contact">Contact</ButtonLink>
      </div>
    </Panel>
  )
}
