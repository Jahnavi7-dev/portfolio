// The text panels for the education scene (src/scenes/trail). Words from resume.ts.
import { ButtonLink } from '../components/Button'
import { panelSurface } from '../components/Panel'
import type { Certification, EducationItem } from '../data/resume'

/** One school or degree, on a solid panel. */
export function EducationPanel({ item }: { item: EducationItem }) {
  return (
    <article className={`${panelSurface} p-5 text-ink`}>
      <h3 className="font-display text-xl leading-tight font-bold">{item.school}</h3>
      <p className="mt-1 text-base leading-snug">{item.degree}</p>
      <p className="mt-0.5 text-sm text-ink-soft">{item.dates}</p>
      <ul className="mt-2 space-y-0.5 text-base font-bold">
        {item.details.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </article>
  )
}

/** One certificate, on a solid panel, with its link. */
export function CertificatePanel({ cert }: { cert: Certification }) {
  return (
    <article className={`${panelSurface} p-5 text-ink`}>
      <h3 className="font-display text-lg leading-tight font-bold">{cert.name}</h3>
      <p className="mt-1 text-sm text-ink-soft">{cert.issuer}</p>
      <div className="mt-3">
        <ButtonLink href={cert.href} external variant="secondary">
          View certificate
        </ButtonLink>
      </div>
    </article>
  )
}
