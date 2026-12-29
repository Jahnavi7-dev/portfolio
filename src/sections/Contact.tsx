// The contact panel and footer line for the sunrise scene (src/scenes/sunrise). Words from resume.ts.
import { ButtonLink } from '../components/Button'
import { panelSurface } from '../components/Panel'
import { resume } from '../data/resume'

export function ContactPanel() {
  const c = resume.contact
  return (
    <div className={`${panelSurface} p-6 text-center text-ink sm:p-8`}>
      <h2 id="contact-title" className="font-display text-4xl font-bold sm:text-5xl wide:text-4xl">
        {resume.contactHeading}
      </h2>
      <p className="mt-3 text-lg text-ink-soft">
        {resume.contactNote} Based in {resume.location}.
      </p>
      <p className="mt-4 text-lg">
        <a href={`mailto:${c.email}`} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
          {c.email}
        </a>
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href={`mailto:${c.email}`} variant="primary">Email me</ButtonLink>
        <ButtonLink href={c.linkedin} external variant="secondary">LinkedIn</ButtonLink>
        <ButtonLink href={c.github} external>GitHub</ButtonLink>
        <ButtonLink href={c.leetcode} external>LeetCode</ButtonLink>
        <ButtonLink href={resume.resumeHref} external>Resume (PDF)</ButtonLink>
      </div>
    </div>
  )
}

/** The footer line's pill, on the sunrise. */
export const FOOTER_PILL = 'mx-auto w-fit rounded-full bg-night/90 px-4 py-1.5'

export function Footer({ className = '' }: { className?: string }) {
  return (
    // the year is the visitor's; the prerendered page may have been built in an earlier one
    <p className={`text-center text-sm text-white/80 ${className}`} suppressHydrationWarning>
      © {new Date().getFullYear()} {resume.name}. {resume.footerNote}
    </p>
  )
}
