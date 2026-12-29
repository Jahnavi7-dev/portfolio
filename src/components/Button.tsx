import type { ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-glow text-ink border-ink hover:bg-[#ffd877]',
  secondary: 'bg-mint text-ink border-ink hover:bg-[#86efc9]',
  ghost: 'bg-paper text-ink border-ink hover:bg-white',
}

/** A link styled as a button. External links open in a new tab. */
export function ButtonLink({
  href,
  children,
  variant = 'ghost',
  external = false,
}: {
  href: string
  children: ReactNode
  variant?: Variant
  external?: boolean
}) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-5 py-2 font-display text-base font-semibold shadow-[3px_3px_0_0_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-0.5 ${styles[variant]}`}
    >
      {children}
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  )
}
