// ─────────────────────────────────────────────────────────────
//  Jarvis, the firefly robot, drawn as one inline SVG.
//  Every colour comes from `jarvis` in src/data/theme.ts.
//  Every movable part is a <g data-part="…"> (see rig.ts) so GSAP
//  can target it. Poses live in poses.ts, light moods in lights.ts.
// ─────────────────────────────────────────────────────────────

import { useId, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { jarvis as c } from '../../data/theme'
import { applyLight, applyPose, rigJarvis } from './animate'
import type { LightLevel } from './lights'
import type { PoseName } from './poses'
import { CX, GROUND, VIEW, mirrorX } from './rig'
import './jarvis.css'

gsap.registerPlugin(useGSAP)

export type JarvisProps = {
  pose?: PoseName
  light?: LightLevel
  className?: string
  /** Accessible name. Leave it out when Jarvis is decorative (then the SVG is aria-hidden). */
  title?: string
  /** Slow idle: belly glow pulse and an occasional blink. Off automatically for reduced motion. */
  idle?: boolean
  /** Seconds to tween when `pose` or `light` changes. 0 = jump straight there. */
  transitionDuration?: number
  /** The <svg> element, for later GSAP timelines. */
  ref?: Ref<SVGSVGElement | null>
  /**
   * Optional extra belly-light colours (from theme.ts). Each becomes a hidden
   * layer, [data-tint="i"] in the glass and [data-tint-halo="i"] behind him,
   * that a scene can fade in (opacity only) to change the light's colour.
   */
  tints?: readonly string[]
}

// ── shape helpers ────────────────────────────────────────────

const OUT = 3 // main outline width
const BIG_RECT = 'M-400 -400H700V700H-400Z'
const MIRROR = `matrix(-1 0 0 1 ${2 * CX} 0)`

function ellipseD(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`
}

const HEAD_D = ellipseD(CX, 98, 62, 42)
const TORSO_D = 'M140 132C174 132 192 160 192 186C192 211 170 225 140 225C110 225 88 211 88 186C88 160 106 132 140 132Z'
const VISOR_D = ellipseD(CX, 104, 47, 28)
const GLASS_D = ellipseD(CX, 188, 26, 23)
const SPARK_D = 'M140 178Q142 186 150 188Q142 190 140 198Q138 190 130 188Q138 186 140 178Z'

/** Flip the right-hand copy of a left-side drawing. Joint groups stay outside this. */
function Mirror({ flip, children }: { flip: boolean; children: ReactNode }) {
  return flip ? <g transform={MIRROR}>{children}</g> : <>{children}</>
}

/** A thin metal limb: dark outline stroke with a metal stroke on top. */
function Limb({ d, w }: { d: string; w: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={c.outline} strokeWidth={w + 4.5} strokeLinecap="round" />
      <path d={d} fill="none" stroke={c.metal} strokeWidth={w} strokeLinecap="round" />
    </>
  )
}

/**
 * A flat shape with rim lighting: a highlight crescent top-left,
 * a shade crescent bottom-right, and a bold outline.
 */
function Rimmed({ d, clipId, fill, hi, shade, hiOff = [5, 6], shadeOff = [-5, -6] }: {
  d: string
  clipId: string
  fill: string
  hi: string
  shade: string
  hiOff?: [number, number]
  shadeOff?: [number, number]
}) {
  return (
    <>
      <g clipPath={`url(#${clipId})`}>
        <path d={d} fill={hi} />
        <path d={d} fill={fill} transform={`translate(${hiOff[0]} ${hiOff[1]})`} />
        <path d={BIG_RECT + d} fill={shade} fillRule="evenodd" transform={`translate(${shadeOff[0]} ${shadeOff[1]})`} />
      </g>
      <path d={d} fill="none" stroke={c.outline} strokeWidth={OUT} strokeLinejoin="round" />
    </>
  )
}

// ── parts ────────────────────────────────────────────────────

function Antenna({ side, ids }: { side: 'left' | 'right'; ids: Ids }) {
  const flip = side === 'right'
  const bx = flip ? mirrorX(101) : 101
  return (
    <g data-part={`antenna-${side}`}>
      <Mirror flip={flip}>
        <Limb d="M124 66Q118 52 114 38" w={3.5} />
        {/* telescopic inner rod: hidden under the tip until the antenna extends */}
        <Limb d="M114 40L109 20" w={2} />
      </Mirror>
      <g data-part={`antenna-${side}-tip`}>
        <g className="jarvis-flicker">
          <circle data-light="tip-glow" cx={bx} cy={14} r={17} fill={`url(#${ids.tipGlow})`} />
        </g>
        <Mirror flip={flip}>
          <Limb d="M114 38Q113 24 103 16" w={3.5} />
          <circle cx={101} cy={14} r={7.5} fill={c.metal} />
        </Mirror>
        <g className="jarvis-flicker">
          <circle data-light="tip-bulb" cx={bx} cy={14} r={7.5} fill={c.antennaTip} />
        </g>
        <circle cx={bx} cy={14} r={7.5} fill="none" stroke={c.outline} strokeWidth={2.5} />
        <circle cx={bx - 2.5} cy={11.5} r={2.2} fill={c.eye} opacity={0.85} />
      </g>
    </g>
  )
}

function Eye({ side, ids }: { side: 'left' | 'right'; ids: Ids }) {
  const cx = side === 'left' ? 118 : mirrorX(118)
  return (
    <g data-part={`eye-${side}`}>
      <g className="jarvis-blink">
        <circle cx={cx} cy={102} r={14} fill={c.eye} />
        <g clipPath={`url(#${side === 'left' ? ids.eyeL : ids.eyeR})`}>
          <g data-part={`pupil-${side}`}>
            <circle cx={cx} cy={103} r={8} fill={c.pupil} />
            {/* highlights sit on the same side on both eyes: one light source */}
            <circle cx={cx - 3.5} cy={99} r={3} fill={c.eye} />
            <circle cx={cx + 3.5} cy={106.5} r={1.3} fill={c.eye} />
          </g>
          {/* eyelid: parked above the eye; poses slide it down (sleepy) or slant it (determined) */}
          <g data-part={`lid-${side}`}>
            <rect x={cx - 20} y={70} width={40} height={32} fill={c.face} />
            <path d={`M${cx - 20} 102H${cx + 20}`} stroke={c.outline} strokeWidth={2.5} />
          </g>
        </g>
      </g>
    </g>
  )
}

/** Wing panel drawn pointing along +x from its joint, then placed at `angle`. */
function Wing({ id, pivot, angle, length: L, width: W, flip }: {
  id: string
  pivot: [number, number]
  angle: number
  length: number
  width: number
  flip: boolean
}) {
  const leaf = `M0 -5C${L * 0.3} ${-W} ${L * 0.85} ${-W} ${L} 0C${L * 0.85} ${W * 0.8} ${L * 0.3} ${W * 0.9} 0 5Z`
  return (
    <g data-part={id}>
      <Mirror flip={flip}>
        <g transform={`translate(${pivot[0]} ${pivot[1]}) rotate(${angle})`}>
          <path d={leaf} fill={c.wing} fillOpacity={0.72} stroke={c.outline} strokeWidth={2.5} strokeLinejoin="round" />
          {/* centre vein and the fold lines between panels */}
          <path d={`M6 0L${L - 8} 0`} stroke={c.wingEdge} strokeWidth={1.8} strokeLinecap="round" />
          <path
            d={`M${L * 0.42} ${-W * 0.78}Q${L * 0.47} 0 ${L * 0.42} ${W * 0.72}M${L * 0.7} ${-W * 0.66}Q${L * 0.75} 0 ${L * 0.7} ${W * 0.56}`}
            fill="none"
            stroke={c.wingEdge}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          {/* rim light on the top edge */}
          <path
            d={`M${L * 0.18} ${-W * 0.62}C${L * 0.4} ${-W * 0.92} ${L * 0.75} ${-W * 0.9} ${L * 0.92} ${-W * 0.3}`}
            fill="none"
            stroke={c.eye}
            strokeOpacity={0.7}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      </Mirror>
    </g>
  )
}

function Arm({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right'
  return (
    <g data-part={`arm-${side}`}>
      <Mirror flip={flip}>
        <Limb d="M98 160Q84 178 82 202" w={5.5} />
      </Mirror>
      <g data-part={`hand-${side}`}>
        <Mirror flip={flip}>
          {/* three fingers, then the palm on top */}
          <Limb d="M82 207L74 216M82 207L82 219M82 207L90 216" w={3.2} />
          <circle cx={82} cy={206} r={6} fill={c.metal} stroke={c.outline} strokeWidth={2.5} />
        </Mirror>
      </g>
      <Mirror flip={flip}>
        {/* shoulder joint */}
        <circle cx={98} cy={160} r={7} fill={c.metal} stroke={c.outline} strokeWidth={2.5} />
        <circle cx={96} cy={158} r={2} fill={c.eye} opacity={0.6} />
      </Mirror>
    </g>
  )
}

/**
 * An upgrade: a folding tool arm on the side of the shell, two metal
 * segments and a glowing claw. Hidden (folded) unless a pose shows it.
 */
function ToolArm({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right'
  return (
    <g data-part={`tool-${side}`}>
      <Mirror flip={flip}>
        <Limb d="M96 204L70 220L48 202" w={4.5} />
        <circle cx={70} cy={220} r={4} fill={c.metal} stroke={c.outline} strokeWidth={2} />
        {/* claw */}
        <path d="M46 200L36 191M46 200L37 208" fill="none" stroke={c.outline} strokeWidth={6} strokeLinecap="round" />
        <path d="M46 200L36 191M46 200L37 208" fill="none" stroke={c.metal} strokeWidth={2.5} strokeLinecap="round" />
        {/* glowing tip */}
        <circle cx={41} cy={199} r={9} fill={c.glow} opacity={0.45} />
        <circle cx={41} cy={199} r={4.5} fill={c.glowCore} stroke={c.outline} strokeWidth={1.5} />
        {/* socket */}
        <circle cx={96} cy={204} r={5.5} fill={c.shellShade} stroke={c.outline} strokeWidth={2.2} />
      </Mirror>
    </g>
  )
}

function Leg({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right'
  return (
    <g data-part={`leg-${side}`}>
      <Mirror flip={flip}>
        <Limb d="M122 222L120 249" w={7} />
        {/* hip joint */}
        <circle cx={122} cy={220} r={5.5} fill={c.metal} stroke={c.outline} strokeWidth={2.2} />
      </Mirror>
      <g data-part={`foot-${side}`}>
        <Mirror flip={flip}>
          <path
            d="M100 268C98 256 106 246 119 246C132 246 139 255 139 265Q139 270 134 270L104 270Q100 270 100 268Z"
            fill={c.feet}
            stroke={c.outline}
            strokeWidth={OUT}
            strokeLinejoin="round"
          />
          {/* sole stripe and a shine */}
          <path d="M101.5 264L137.5 264" stroke={c.outline} strokeOpacity={0.35} strokeWidth={2.5} />
          <path d="M106 256Q110 250 117 249.5" fill="none" stroke={c.eye} strokeOpacity={0.7} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={120} cy={249} r={5} fill={c.metal} stroke={c.outline} strokeWidth={2.2} />
        </Mirror>
      </g>
    </g>
  )
}

/** A lightning spark used in the charging-up effect. */
function Bolt({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  return (
    <path
      d="M1 -15L-7 2L-1 2L-4 15L7 -3L1 -3L4 -15Z"
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      fill={c.antennaTip}
      stroke={c.outline}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  )
}

/** Blazing light rays around the belly. */
function rayPoints() {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = ((i * 36 + 18) * Math.PI) / 180
    const w = 0.09
    const p = (r: number, da: number) => `${(CX + r * Math.cos(a + da)).toFixed(1)},${(188 + r * Math.sin(a + da)).toFixed(1)}`
    pts.push(`M${p(70, -w)}L${p(i % 2 ? 118 : 132, 0)}L${p(70, w)}Z`)
  }
  return pts.join('')
}
const RAYS_D = rayPoints()

type Ids = ReturnType<typeof makeIds>
function makeIds(uid: string) {
  const u = `jg${uid.replace(/[^a-zA-Z0-9]/g, '')}`
  return {
    title: `${u}-title`,
    head: `${u}-head`,
    torso: `${u}-torso`,
    eyeL: `${u}-eyeL`,
    eyeR: `${u}-eyeR`,
    halo: `${u}-halo`,
    core: `${u}-core`,
    tipGlow: `${u}-tipglow`,
    pool: `${u}-pool`,
    tint: (i: number) => `${u}-tint${i}`,
  }
}

/** Small number from a string, so each Jarvis blinks at its own moment. */
function seed(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 997
  return h
}

// ── the component ────────────────────────────────────────────

export function Jarvis({
  pose = 'standing',
  light = 'normal',
  className = '',
  title,
  idle = true,
  transitionDuration = 0,
  ref,
  tints = [],
}: JarvisProps) {
  const uid = useId()
  const ids = makeIds(uid)
  const svgRef = useRef<SVGSVGElement>(null)
  useImperativeHandle(ref, () => svgRef.current!, [])

  const lastPose = useRef(pose)
  const lastLight = useRef(light)

  const tweenTime = () =>
    transitionDuration > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? transitionDuration : 0

  // Once on mount: pin the pivots, then jump straight to the starting pose and light.
  useGSAP(
    () => {
      const root = svgRef.current
      if (!root) return
      rigJarvis(root)
      applyPose(root, pose)
      applyLight(root, light)
      lastPose.current = pose
      lastLight.current = light
    },
    { scope: svgRef },
  )

  // Later changes: tween (or jump, with reduced motion) to the new pose / light.
  useGSAP(
    () => {
      const root = svgRef.current
      if (!root || lastPose.current === pose) return
      applyPose(root, pose, { duration: tweenTime() })
      lastPose.current = pose
    },
    { dependencies: [pose], scope: svgRef },
  )

  useGSAP(
    () => {
      const root = svgRef.current
      if (!root || lastLight.current === light) return
      applyLight(root, light, { duration: tweenTime() })
      lastLight.current = light
    },
    { dependencies: [light], scope: svgRef },
  )

  const a11y = title
    ? { role: 'img', 'aria-labelledby': ids.title }
    : { 'aria-hidden': true as const, focusable: 'false' as const }

  const style = { '--jarvis-blink-delay': `${-(seed(uid) % 60) / 10}s` } as CSSProperties

  return (
    <svg
      ref={svgRef}
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      className={`jarvis ${className}`}
      data-light={light}
      data-idle={idle ? 'on' : 'off'}
      style={style}
      {...a11y}
    >
      {title && <title id={ids.title}>{title}</title>}

      <defs>
        <clipPath id={ids.head}>
          <path d={HEAD_D} />
        </clipPath>
        <clipPath id={ids.torso}>
          <path d={TORSO_D} />
        </clipPath>
        {/* a touch wider than the eye white, so a lowered lid fully covers its edge */}
        <clipPath id={ids.eyeL}>
          <circle cx={118} cy={102} r={15.2} />
        </clipPath>
        <clipPath id={ids.eyeR}>
          <circle cx={mirrorX(118)} cy={102} r={15.2} />
        </clipPath>
        <radialGradient id={ids.halo}>
          <stop offset="0" stopColor={c.glowCore} stopOpacity={0.9} />
          <stop offset="0.35" stopColor={c.glow} stopOpacity={0.45} />
          <stop offset="1" stopColor={c.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={ids.core}>
          <stop offset="0" stopColor={c.glowCore} />
          <stop offset="0.6" stopColor={c.glowCore} stopOpacity={0.7} />
          <stop offset="1" stopColor={c.glowCore} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={ids.tipGlow}>
          <stop offset="0" stopColor={c.antennaTip} stopOpacity={0.9} />
          <stop offset="1" stopColor={c.antennaTip} stopOpacity={0} />
        </radialGradient>
        {tints.map((col, i) => (
          <radialGradient key={i} id={ids.tint(i)}>
            <stop offset="0" stopColor={col} stopOpacity={0.8} />
            <stop offset="0.4" stopColor={col} stopOpacity={0.35} />
            <stop offset="1" stopColor={col} stopOpacity={0} />
          </radialGradient>
        ))}
        <radialGradient id={ids.pool}>
          <stop offset="0" stopColor={c.glow} stopOpacity={0.55} />
          <stop offset="1" stopColor={c.glow} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* ground: dark contact shadow plus a pool of belly light */}
      <g data-part="shadow">
        <g className="jarvis-flicker">
          <ellipse data-light="pool" cx={CX} cy={GROUND} rx={110} ry={16} fill={`url(#${ids.pool})`} />
        </g>
        <ellipse cx={CX} cy={GROUND} rx={64} ry={7} fill={c.outline} opacity={0.55} />
      </g>

      <g data-part="body">
        {/* glow behind everything */}
        <g className="jarvis-flicker">
          <g className="jarvis-pulse-scale">
            <path data-light="rays" d={RAYS_D} fill={c.glowCore} />
            <circle data-light="halo" cx={CX} cy={188} r={120} fill={`url(#${ids.halo})`} />
          </g>
        </g>
        {tints.map((_, i) => (
          <circle key={i} data-tint-halo={i} cx={CX} cy={188} r={115} fill={`url(#${ids.tint(i)})`} opacity={0} />
        ))}

        {/* four folding wing panels, behind the body */}
        <Wing id="wing-lower-left" pivot={[114, 168]} angle={156} length={54} width={15} flip={false} />
        <Wing id="wing-lower-right" pivot={[114, 168]} angle={156} length={54} width={15} flip />
        <Wing id="wing-upper-left" pivot={[110, 150]} angle={140} length={76} width={21} flip={false} />
        <Wing id="wing-upper-right" pivot={[110, 150]} angle={140} length={76} width={21} flip />

        <g data-part="shell">
          <Rimmed d={TORSO_D} clipId={ids.torso} fill={c.shell} hi={c.shellHighlight} shade={c.shellShade} />
          {/* rivets */}
          <circle cx={103} cy={164} r={2.6} fill={c.shellShade} stroke={c.outline} strokeWidth={1.2} />
          <circle cx={mirrorX(103)} cy={164} r={2.6} fill={c.shellShade} stroke={c.outline} strokeWidth={1.2} />

          <g data-part="belly-light">
            {/* bezel */}
            <path d={ellipseD(CX, 188, 34, 31)} fill={c.shellShade} stroke={c.outline} strokeWidth={OUT} />
            <circle cx={CX} cy={160.5} r={1.8} fill={c.shellHighlight} />
            <circle cx={CX} cy={215.5} r={1.8} fill={c.shellHighlight} />
            <circle cx={CX - 30.5} cy={188} r={1.8} fill={c.shellHighlight} />
            <circle cx={CX + 30.5} cy={188} r={1.8} fill={c.shellHighlight} />
            {/* dark glass with an unlit spark inside */}
            <path d={GLASS_D} fill={c.face} />
            <path d={SPARK_D} fill={c.metal} opacity={0.45} />
            {/* the light itself */}
            <g className="jarvis-flicker">
              <g className="jarvis-pulse-fade">
                <path data-light="fill" d={GLASS_D} fill={c.glow} />
                <g data-light="core">
                  <path d={ellipseD(CX, 189, 21, 19)} fill={`url(#${ids.core})`} />
                  <path d={SPARK_D} fill={c.glowCore} />
                </g>
              </g>
            </g>
            {/* optional colour tints over the light */}
            {tints.map((col, i) => (
              <path key={i} data-tint={i} d={GLASS_D} fill={col} opacity={0} />
            ))}
            {/* glass shine and rim */}
            <path d="M121 180Q124 171 133 168" fill="none" stroke={c.eye} strokeOpacity={0.75} strokeWidth={3} strokeLinecap="round" />
            <circle cx={153} cy={203} r={1.8} fill={c.eye} opacity={0.6} />
            <path d={GLASS_D} fill="none" stroke={c.outline} strokeWidth={2.5} />
          </g>
        </g>

        <Leg side="left" />
        <Leg side="right" />

        <g data-part="head">
          <Antenna side="left" ids={ids} />
          <Antenna side="right" ids={ids} />

          <Rimmed d={HEAD_D} clipId={ids.head} fill={c.shell} hi={c.shellHighlight} shade={c.shellShade} hiOff={[5, 7]} shadeOff={[-4, -7]} />
          {/* warm rim light from the belly, on the underside of the head */}
          <g clipPath={`url(#${ids.head})`}>
            <g className="jarvis-flicker">
              <path data-light="rim" d={BIG_RECT + HEAD_D} fill={c.glow} fillRule="evenodd" transform="translate(0 -6)" />
            </g>
          </g>
          <path d={HEAD_D} fill="none" stroke={c.outline} strokeWidth={OUT} />

          {/* antenna sockets */}
          <circle cx={124} cy={64} r={6} fill={c.shellShade} stroke={c.outline} strokeWidth={2.5} />
          <circle cx={mirrorX(124)} cy={64} r={6} fill={c.shellShade} stroke={c.outline} strokeWidth={2.5} />

          {/* face plate */}
          <path d={VISOR_D} fill={c.face} stroke={c.outline} strokeWidth={2.5} />
          <path d="M104 91Q110 81 124 78.5" fill="none" stroke={c.eye} strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />

          <Eye side="left" ids={ids} />
          <Eye side="right" ids={ids} />

          <g data-part="mouth">
            <path d="M132 121Q140 127.5 148 121" fill="none" stroke={c.eye} strokeWidth={3} strokeLinecap="round" />
          </g>

          {/* listening: sound arcs next to the extended antenna tips */}
          <g data-part="fx-listen" fill="none" stroke={c.glowCore} strokeWidth={3} strokeLinecap="round">
            <path d="M78 -6Q71 4 77 15M69 -12Q59 3 67 20" />
            <path d="M202 -6Q209 4 203 15M211 -12Q221 3 213 20" />
          </g>
        </g>

        {/* upgrade: tool arms, behind the arms */}
        <ToolArm side="left" />
        <ToolArm side="right" />

        {/* arms in front of the head, so a raised hand never hides behind it */}
        <Arm side="left" />
        <Arm side="right" />

        {/* charging up: sparks around the body */}
        <g data-part="fx-charge">
          <Bolt x={64} y={150} r={-15} />
          <Bolt x={216} y={150} r={15} />
          <Bolt x={56} y={214} r={-30} s={0.8} />
          <Bolt x={224} y={214} r={30} s={0.8} />
          <Bolt x={140} y={252} r={0} s={0.7} />
        </g>
      </g>

      {/* ground slam: shockwave rings, cracks and dust */}
      <g data-part="fx-slam">
        <ellipse cx={CX} cy={GROUND} rx={128} ry={13} fill="none" stroke={c.glowCore} strokeWidth={3.5} />
        <ellipse cx={CX} cy={GROUND} rx={100} ry={9} fill="none" stroke={c.glow} strokeWidth={2.5} />
        <path
          d="M78 270L64 276L58 272L44 279M202 270L216 276L222 272L236 279M120 271L112 278M160 271L168 278"
          fill="none"
          stroke={c.glow}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* dust clouds */}
        <g fill={c.metal} opacity={0.55}>
          <circle cx={14} cy={262} r={9} />
          <circle cx={26} cy={254} r={10} />
          <circle cx={36} cy={264} r={7} />
          <circle cx={266} cy={262} r={9} />
          <circle cx={254} cy={254} r={10} />
          <circle cx={244} cy={264} r={7} />
        </g>
        <path
          d="M60 226L50 214M220 226L230 214M40 238L26 232M240 238L254 232"
          stroke={c.glowCore}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
