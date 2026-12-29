// ─────────────────────────────────────────────────────────────
//  Scene 2, Giant mode: the decorative art. All aria-hidden.
//  Colours come from `stormArt` in src/data/theme.ts.
// ─────────────────────────────────────────────────────────────

import { stormArt } from '../../data/theme'

type Puff = readonly [cx: number, cy: number, r: number]

/** A cloud: overlapping circles on a flat base. */
function cloudPuffs(cx: number, cy: number, w: number): Puff[] {
  return [
    [cx - w * 0.32, cy, w * 0.2],
    [cx - w * 0.08, cy - w * 0.1, w * 0.27],
    [cx + w * 0.2, cy - w * 0.04, w * 0.22],
    [cx + w * 0.38, cy + w * 0.04, w * 0.14],
  ]
}

function Cloud({ cx, cy, w, fill, rim }: { cx: number; cy: number; w: number; fill: string; rim?: string }) {
  const puffs = cloudPuffs(cx, cy, w)
  const base = { x: cx - w * 0.5, y: cy, width: w, height: w * 0.16, rx: w * 0.08 }
  return (
    <g>
      {/* rim light: the same shapes nudged up, peeking out above the cloud */}
      {rim && (
        <g fill={rim} transform="translate(0 -5)">
          {puffs.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      )}
      <g fill={fill}>
        {puffs.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
        <rect {...base} />
      </g>
    </g>
  )
}

/**
 * Two layers of distant storm clouds, wider than the screen so they can
 * drift sideways (parallax) without showing an edge.
 */
export function StormClouds() {
  return (
    <>
      <svg
        data-anim="clouds-far"
        viewBox="0 0 1600 400"
        preserveAspectRatio="xMidYMin slice"
        className="absolute top-[7%] -left-[15%] h-[42%] w-[130%] opacity-0"
        aria-hidden="true"
        focusable="false"
      >
        <g opacity={0.75}>
          <Cloud cx={180} cy={120} w={300} fill={stormArt.cloudFar} />
          <Cloud cx={620} cy={70} w={240} fill={stormArt.cloudFar} />
          <Cloud cx={1030} cy={140} w={340} fill={stormArt.cloudFar} />
          <Cloud cx={1440} cy={80} w={260} fill={stormArt.cloudFar} />
        </g>
      </svg>
      <svg
        data-anim="clouds-near"
        viewBox="0 0 1600 400"
        preserveAspectRatio="xMidYMin slice"
        className="absolute top-[22%] -left-[15%] h-[48%] w-[130%] opacity-0"
        aria-hidden="true"
        focusable="false"
      >
        <Cloud cx={330} cy={210} w={420} fill={stormArt.cloudNear} rim={stormArt.cloudRim} />
        <Cloud cx={900} cy={260} w={360} fill={stormArt.cloudNear} rim={stormArt.cloudRim} />
        <Cloud cx={1360} cy={190} w={440} fill={stormArt.cloudNear} rim={stormArt.cloudRim} />
      </svg>
    </>
  )
}

/**
 * Rocky ground along the bottom. Its edge sits at var(--ground) above the
 * bottom of the scene, where Jarvis's feet go.
 */
export function Ground() {
  // the svg is (ground + 3svh) tall; its edge is 3 / (5 + 3) of the way down
  const edge = 'M0 40L90 34L170 39L260 33L350 38L430 35L520 40L610 34L700 37L800 33L890 38L980 35L1070 40L1160 34L1250 38L1340 33L1430 37L1520 34L1600 39'
  return (
    <svg
      viewBox="0 0 1600 100"
      preserveAspectRatio="none"
      className="absolute bottom-0 -left-4 h-[calc(var(--ground)+3svh)] w-[calc(100%+2rem)]"
      aria-hidden="true"
      focusable="false"
    >
      <path d={`${edge}V100H0Z`} fill={stormArt.ground} />
      <path d={edge} fill="none" stroke={stormArt.groundTop} strokeWidth={3} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/**
 * The crack of light across the ground. The scene grows it out from the
 * middle (scaleX) when Jarvis slams the ground.
 */
export function Crack() {
  const line = 'M0 14L50 11L95 16L150 10L205 15L255 12L300 17L350 11L400 15L450 12L500 14L550 12L600 15L650 11L700 17L745 12L795 15L850 10L905 16L950 11L1000 14'
  const branches = 'M150 10L135 3M300 17L318 25M450 12L440 4M550 12L562 3M700 17L688 25M850 10L866 3'
  return (
    <svg
      data-anim="crack"
      viewBox="0 0 1000 28"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-[calc(var(--ground)-14px)] h-7 w-full opacity-0"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <path d={line} stroke={stormArt.crackGlow} strokeOpacity={0.4} strokeWidth={12} vectorEffect="non-scaling-stroke" />
        <path d={branches} stroke={stormArt.crackGlow} strokeOpacity={0.5} strokeWidth={6} vectorEffect="non-scaling-stroke" />
        <path d={line} stroke={stormArt.crackCore} strokeWidth={3.5} vectorEffect="non-scaling-stroke" />
        <path d={branches} stroke={stormArt.crackCore} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  )
}

const STAR_D = 'M0 -11Q2.4 -2.4 11 0Q2.4 2.4 0 11Q-2.4 2.4 -11 0Q-2.4 -2.4 0 -11Z'

/**
 * Three little stars that circle over his head when he's dizzy.
 * The scene moves them around an ellipse (see placeDizzyStars).
 */
export function DizzyStars() {
  return (
    <svg
      data-anim="dizzy"
      viewBox="-100 -40 200 80"
      className="absolute top-[-3%] left-[25%] h-[16%] w-[50%] overflow-visible opacity-0"
      aria-hidden="true"
      focusable="false"
    >
      {[0, 1, 2].map((i) => (
        <path key={i} data-star={i} d={STAR_D} fill={stormArt.dizzyStar} />
      ))}
    </svg>
  )
}

/** Put the dizzy stars at `angle` (radians) around their ellipse; the ones behind are smaller and dimmer. */
export function placeDizzyStars(svg: Element, angle: number) {
  const stars = svg.querySelectorAll('[data-star]')
  stars.forEach((star, i) => {
    const a = angle + (i * 2 * Math.PI) / stars.length
    const depth = (Math.sin(a) + 1) / 2 // 0 = behind his head, 1 = in front
    const x = Math.round(Math.cos(a) * 72 * 10) / 10
    const y = Math.round(Math.sin(a) * 16 * 10) / 10
    star.setAttribute('transform', `translate(${x} ${y}) scale(${(0.7 + depth * 0.5).toFixed(2)})`)
    star.setAttribute('opacity', (0.55 + depth * 0.45).toFixed(2))
  })
}
