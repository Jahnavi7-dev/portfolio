// ─────────────────────────────────────────────────────────────
//  Jarvis's feelings show in his light. Each mood sets how strong
//  every glowing layer is (0 = dark, 1 = full).
//  Colours come from theme.ts. These are only strengths.
// ─────────────────────────────────────────────────────────────

export const LIGHT_LEVELS = ['off', 'soft', 'flicker', 'normal', 'blazing'] as const
export type LightLevel = (typeof LIGHT_LEVELS)[number]

export type LightSettings = {
  /** warm colour filling the lantern glass */
  fill: number
  /** bright core and spark inside the glass */
  core: number
  /** soft glow around the whole body */
  halo: number
  haloScale: number
  /** light rays: only at full power */
  rays: number
  raysScale: number
  /** antenna bulbs */
  tip: number
  /** warm rim light on the underside of the head */
  rim: number
  /** pool of light on the ground */
  pool: number
}

export const LIGHTS: Record<LightLevel, LightSettings> = {
  off: { fill: 0, core: 0, halo: 0, haloScale: 0.6, rays: 0, raysScale: 0.8, tip: 0, rim: 0, pool: 0 },
  soft: { fill: 0.25, core: 0.8, halo: 0.2, haloScale: 0.65, rays: 0, raysScale: 0.8, tip: 0.4, rim: 0.2, pool: 0.15 },
  // "flicker" also turns on a stuttering CSS animation (see jarvis.css)
  flicker: { fill: 0.85, core: 0.7, halo: 0.38, haloScale: 0.85, rays: 0, raysScale: 0.8, tip: 0.8, rim: 0.45, pool: 0.35 },
  normal: { fill: 0.9, core: 0.85, halo: 0.42, haloScale: 0.9, rays: 0, raysScale: 0.8, tip: 0.9, rim: 0.5, pool: 0.45 },
  blazing: { fill: 1, core: 1, halo: 0.85, haloScale: 1.2, rays: 0.9, raysScale: 1.1, tip: 1, rim: 0.9, pool: 0.9 },
}

export const LIGHT_LABELS: Record<LightLevel, string> = {
  off: 'Off',
  soft: 'Soft (shy)',
  flicker: 'Flicker (nervous)',
  normal: 'Normal',
  blazing: 'Blazing (full power)',
}
