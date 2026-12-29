import { useEffect, useState } from 'react'
import { resume } from '../data/resume'

const links = [
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
]

/** The section crossing the middle of the screen, if it has a link here. */
function useCurrentSection() {
  const [current, setCurrent] = useState<string | null>(null)
  useEffect(() => {
    const sections = links.map((l) => document.getElementById(l.href.slice(1))).filter((el): el is HTMLElement => !!el)
    const inView = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id))
        setCurrent(links.map((l) => l.href.slice(1)).find((id) => inView.has(id)) ?? null)
      },
      { rootMargin: '-50% 0px -50% 0px' }, // a line across the middle of the screen
    )
    sections.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return current
}

/** Fixed recruiter shortcut bar: jump to any section without the animation. */
export function TopBar() {
  const current = useCurrentSection()
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-night/90 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1 px-2 sm:px-6"
      >
        <a href="#top" className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md font-display text-lg font-semibold text-white">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span className="hidden md:inline">{resume.name}</span>
          <span className="sr-only md:hidden">Home</span>
        </a>
        <ul className="flex items-center gap-0.5 sm:gap-2">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={current === l.href.slice(1) ? 'true' : undefined}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-1 text-[13px] font-bold text-white/90 hover:text-glow aria-[current]:text-glow sm:px-3 sm:text-base"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={resume.resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group ml-1 inline-flex min-h-11 items-center rounded-full text-[13px] font-bold text-ink sm:text-base"
            >
              {/* the pill is the look; the link around it is the 44px touch target */}
              <span className="rounded-full bg-glow px-2.5 py-1.5 group-hover:bg-[#ffd877]">
                Resume<span className="sr-only"> (PDF, opens in a new tab)</span>
              </span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
