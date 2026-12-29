/** A scene's heading (a real h2) with its kicker, on a solid night-blue pill. */
export function HeadingPill({ id, kicker, children, className = '' }: { id: string; kicker: string; children: string; className?: string }) {
  return (
    <div className={`rounded-2xl border-2 border-white/15 bg-night px-6 py-2 text-center wide:py-1.5 wide:text-left ${className}`}>
      <p className="font-display text-sm font-semibold tracking-widest text-glow uppercase">{kicker}</p>
      <h2 id={id} className="font-display text-3xl leading-tight font-bold text-white sm:text-4xl wide:text-3xl">
        {children}
      </h2>
    </div>
  )
}

/** Jarvis's speech bubble: decorative (aria-hidden by its parent), pops in on the timeline. */
export function Bubble({ text, side = 'left', className = 'max-w-[15rem]' }: { text: string; side?: 'left' | 'right'; className?: string }) {
  return (
    <div
      data-anim="bubble"
      className={`absolute bottom-[88%] w-max ${side === 'left' ? 'right-[62%]' : 'left-[62%]'} rounded-2xl border-2 border-ink bg-paper px-[1.1em] py-[0.45em] font-display text-[clamp(13px,1.6vw,18px)] leading-snug font-semibold text-ink opacity-0 shadow-[3px_3px_0_0_rgba(0,0,0,0.45)] motion-reduce:hidden ${className}`}
    >
      {text}
      {/* tail, pointing down at his head */}
      <span
        className={`absolute -bottom-[9px] h-4 w-4 rotate-45 border-r-2 border-b-2 border-ink bg-paper ${side === 'left' ? 'right-[18%]' : 'left-[18%]'}`}
      />
    </div>
  )
}
