import type { ReactNode } from 'react'

/** The look of a panel: solid paper, ink border, hard shadow. */
export const panelSurface = 'rounded-3xl border-2 border-ink bg-paper shadow-[6px_6px_0_0_rgba(0,0,0,0.45)]'

/** Solid, high-contrast panel. All resume text sits on one of these. */
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`${panelSurface} p-6 text-ink sm:p-8 ${className}`}>
      {children}
    </div>
  )
}
