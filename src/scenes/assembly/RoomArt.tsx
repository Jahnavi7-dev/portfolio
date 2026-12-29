// ─────────────────────────────────────────────────────────────
//  The assembly room: window (stars, moon, city), workbench, laptop.
//  Flat shapes, bold outlines, rim light. Colours from `room` in theme.ts.
//  Parallax layers are [data-layer="…"] groups.
// ─────────────────────────────────────────────────────────────

import { useId } from 'react'
import { room, sky } from '../../data/theme'
import { Stars } from '../Sky'

const OUT = 3

/** Buildings for the skyline, from a fixed seed. */
function skyline(seed: number, count: number, minH: number, maxH: number, base: number) {
  let s = seed
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  const out: { x: number; w: number; h: number; lit: [number, number][] }[] = []
  let x = 10
  for (let i = 0; i < count && x < 300; i++) {
    const w = 18 + Math.round(rand() * 22)
    const h = minH + Math.round(rand() * (maxH - minH))
    const lit: [number, number][] = []
    for (let wy = base - h + 8; wy < base - 6; wy += 11) {
      for (let wx = x + 4; wx < x + w - 6; wx += 8) if (rand() > 0.72) lit.push([wx, wy])
    }
    out.push({ x, w, h, lit })
    x += w + 2 + Math.round(rand() * 4)
  }
  return out
}

const FAR = skyline(11, 14, 40, 85, 236)
const NEAR = skyline(29, 12, 22, 55, 236)

/** The window, sized by its height. Glass: x 24–276, y 20–216. */
export function RoomWindow({ className = '' }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const glass = `rw${uid}-glass`
  const night = `rw${uid}-night`
  return (
    <svg viewBox="0 0 300 240" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={glass}>
          <rect x={24} y={20} width={252} height={196} rx={6} />
        </clipPath>
        <linearGradient id={night} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.midnight[0]} />
          <stop offset="1" stopColor={sky.midnight[1]} />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${glass})`}>
        <rect x={0} y={0} width={300} height={240} fill={`url(#${night})`} />
        <g data-layer="win-stars">
          <Stars />
        </g>
        <g data-layer="moon">
          <circle cx={222} cy={64} r={19} fill={room.moon} />
          <circle cx={230} cy={58} r={16} fill={sky.midnight[0]} opacity={0.9} />
        </g>
        {/* far city, then near city: they drift at different speeds */}
        <g data-layer="city-far">
          {FAR.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={236 - b.h} width={b.w} height={b.h + 20} fill={room.cityFar} />
              {b.lit.map(([wx, wy], j) => (
                <rect key={j} x={wx} y={wy} width={3.5} height={4.5} fill={room.cityWindow} opacity={0.75} />
              ))}
            </g>
          ))}
        </g>
        <g data-layer="city-near">
          {NEAR.map((b, i) => (
            <g key={i}>
              <rect x={b.x - 6} y={250 - b.h} width={b.w} height={b.h + 20} fill={room.cityNear} />
              {b.lit.map(([wx, wy], j) => (
                <rect key={j} x={wx - 6} y={wy + 14} width={3.5} height={4.5} fill={room.cityWindow} />
              ))}
            </g>
          ))}
        </g>
      </g>

      {/* frame: outer shape with the glass cut out */}
      <path
        d="M14 8H286Q292 8 292 14V222Q292 228 286 228H14Q8 228 8 222V14Q8 8 14 8ZM30 20Q24 20 24 26V210Q24 216 30 216H270Q276 216 276 210V26Q276 20 270 20Z"
        fill={room.frame}
        fillRule="evenodd"
        stroke={room.outline}
        strokeWidth={OUT}
        strokeLinejoin="round"
      />
      {/* mullions */}
      <rect x={146} y={20} width={8} height={196} fill={room.frame} stroke={room.outline} strokeWidth={2.5} />
      <rect x={24} y={113} width={252} height={7} fill={room.frame} stroke={room.outline} strokeWidth={2.5} />
      {/* rim light along the top and left of the frame */}
      <path d="M12 222V16Q12 11 17 11H283" fill="none" stroke={room.frameLight} strokeWidth={2.5} strokeLinecap="round" />
      {/* sill */}
      <rect x={2} y={224} width={296} height={13} rx={4} fill={room.sill} stroke={room.outline} strokeWidth={OUT} />
      <path d="M7 227.5H293" stroke={room.frameLight} strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}

/** The workbench front, stretched to its box. */
export function Bench({ className = '' }: { className?: string }) {
  const line = { vectorEffect: 'non-scaling-stroke' as const }
  return (
    <svg viewBox="0 0 400 100" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      <rect x={0} y={0} width={400} height={14} fill={room.benchTop} />
      <rect x={0} y={14} width={400} height={86} fill={room.benchFront} />
      <rect x={0} y={14} width={400} height={7} fill={room.benchShade} />
      {/* planks */}
      <path d="M0 46H400M0 74H400" stroke={room.benchShade} strokeWidth={2.5} {...line} />
      <path d="M120 21V46M290 46V74M70 74V100M210 21V46M350 74V100" stroke={room.benchShade} strokeWidth={2} {...line} />
      {/* rim light on the bench edge, and outlines */}
      <path d="M0 2.5H400" stroke={room.benchTopLight} strokeWidth={3} {...line} />
      <path d="M0 0.5H400M0 14H400" stroke={room.outline} strokeWidth={OUT} {...line} />
    </svg>
  )
}

/** Open laptop on the bench, screen glowing. Its bottom edge sits on the bench. */
export function Laptop({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 112" className={className} aria-hidden="true" focusable="false">
      {/* lid */}
      <rect x={20} y={6} width={120} height={92} rx={7} fill={room.laptopShade} stroke={room.outline} strokeWidth={OUT} />
      <rect x={28} y={14} width={104} height={76} rx={3} fill={room.screen} />
      {/* code on the screen */}
      <g fill={room.screenLine} opacity={0.55}>
        <rect x={35} y={22} width={38} height={5} rx={2.5} />
        <rect x={43} y={32} width={56} height={5} rx={2.5} />
        <rect x={43} y={42} width={30} height={5} rx={2.5} />
        <rect x={51} y={52} width={46} height={5} rx={2.5} />
        <rect x={43} y={62} width={24} height={5} rx={2.5} />
        <rect x={35} y={72} width={18} height={5} rx={2.5} />
      </g>
      <path d="M33 19L60 19" stroke={room.laptop} strokeOpacity={0.9} strokeWidth={2} strokeLinecap="round" />
      {/* base */}
      <path d="M4 110L156 110L146 97L14 97Z" fill={room.laptop} stroke={room.outline} strokeWidth={OUT} strokeLinejoin="round" />
      <path d="M17 100.5H143" stroke={room.laptopShade} strokeWidth={2} strokeLinecap="round" />
      <rect x={66} y={104} width={28} height={3} rx={1.5} fill={room.laptopShade} />
    </svg>
  )
}
