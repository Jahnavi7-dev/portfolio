// ─────────────────────────────────────────────────────────────
//  Jarvis's skeleton: the list of movable parts and where each
//  one's joint (pivot) is. All numbers are in the SVG's own
//  units (the viewBox), drawn in the standing pose.
// ─────────────────────────────────────────────────────────────

/** The SVG viewBox. Jarvis stands centred on x = CX with feet on y = GROUND. */
export const VIEW = { x: 0, y: -20, w: 280, h: 300 }
export const CX = 140
export const GROUND = 270

/** Every part GSAP can move. Each is a <g data-part="…"> in the SVG. */
export const PART_IDS = [
  'shadow',
  'body',
  'wing-upper-left',
  'wing-upper-right',
  'wing-lower-left',
  'wing-lower-right',
  'leg-left',
  'leg-right',
  'foot-left',
  'foot-right',
  'shell',
  'belly-light',
  'arm-left',
  'arm-right',
  'hand-left',
  'hand-right',
  'head',
  'antenna-left',
  'antenna-left-tip',
  'antenna-right',
  'antenna-right-tip',
  'eye-left',
  'eye-right',
  'pupil-left',
  'pupil-right',
  'lid-left',
  'lid-right',
  'mouth',
  // upgrades: tool arms that unfold from the shell (hidden unless a pose shows them)
  'tool-left',
  'tool-right',
  // effects: hidden unless a pose turns them on
  'fx-charge',
  'fx-slam',
  'fx-listen',
] as const

export type PartId = (typeof PART_IDS)[number]

/** Mirror an x value from Jarvis's left side to his right side. */
export const mirrorX = (x: number) => 2 * CX - x

type Point = readonly [number, number]

/** The joint each part turns around, in viewBox units. */
export const PIVOTS: Record<PartId, Point> = {
  shadow: [CX, GROUND],
  body: [CX, 200], // centre of mass
  'wing-upper-left': [110, 150],
  'wing-upper-right': [mirrorX(110), 150],
  'wing-lower-left': [114, 168],
  'wing-lower-right': [mirrorX(114), 168],
  'leg-left': [122, 220], // hip
  'leg-right': [mirrorX(122), 220],
  'foot-left': [120, 250], // ankle
  'foot-right': [mirrorX(120), 250],
  shell: [CX, 180],
  'belly-light': [CX, 188],
  'arm-left': [98, 160], // shoulder
  'arm-right': [mirrorX(98), 160],
  'hand-left': [82, 204], // wrist
  'hand-right': [mirrorX(82), 204],
  head: [CX, 140], // neck
  'antenna-left': [124, 64], // socket on the head
  'antenna-left-tip': [114, 38], // telescopic joint
  'antenna-right': [mirrorX(124), 64],
  'antenna-right-tip': [mirrorX(114), 38],
  'eye-left': [118, 102],
  'eye-right': [mirrorX(118), 102],
  'pupil-left': [118, 102],
  'pupil-right': [mirrorX(118), 102],
  'lid-left': [118, 102],
  'lid-right': [mirrorX(118), 102],
  mouth: [CX, 122],
  'tool-left': [96, 204], // socket on the side of the shell
  'tool-right': [mirrorX(96), 204],
  'fx-charge': [CX, 188],
  'fx-slam': [CX, GROUND],
  'fx-listen': [CX, 20],
}

/**
 * Light, springy parts that should trail behind the body when it moves.
 * Each pose gives them a follow-through offset (see poses.ts).
 */
export const SECONDARY_PARTS = [
  'antenna-left',
  'antenna-left-tip',
  'antenna-right',
  'antenna-right-tip',
  'wing-upper-left',
  'wing-upper-right',
  'wing-lower-left',
  'wing-lower-right',
] as const satisfies readonly PartId[]

export type SecondaryPart = (typeof SECONDARY_PARTS)[number]

/** Parts that sit directly inside `body` (their x / y are in the body's frame). */
export const BODY_CHILDREN = [
  'wing-upper-left',
  'wing-upper-right',
  'wing-lower-left',
  'wing-lower-right',
  'shell',
  'leg-left',
  'leg-right',
  'head',
  'arm-left',
  'arm-right',
  'tool-left',
  'tool-right',
  'fx-charge',
] as const satisfies readonly PartId[]
