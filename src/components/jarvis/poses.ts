// ─────────────────────────────────────────────────────────────
//  Jarvis's poses, as data.
//  Each pose lists only the parts that move away from the
//  standing drawing. Anything left out goes back to neutral.
//  Rotation is in degrees (positive = clockwise), x / y in
//  viewBox units. Parts on Jarvis's left side swing outward with
//  positive rotation, parts on his right side with negative.
// ─────────────────────────────────────────────────────────────

import type { LightLevel } from './lights'
import type { PartId, SecondaryPart } from './rig'

export type PartTransform = {
  x?: number
  y?: number
  rotation?: number
  scale?: number
  scaleX?: number
  scaleY?: number
  opacity?: number
}

export type Pose = {
  label: string
  /** one line on what the pose is for */
  note: string
  /** the light mood that suits this pose */
  light: LightLevel
  parts: Partial<Record<PartId, PartTransform>>
  /**
   * Follow-through: extra degrees of rotation that antennae and wings
   * carry for a moment when Jarvis moves INTO this pose, before they
   * settle. Later phases add this as a lagging overshoot.
   */
  followThrough: Partial<Record<SecondaryPart, number>>
}

/** Neutral values for parts that are hidden unless a pose shows them. */
export const PART_DEFAULTS: Partial<Record<PartId, PartTransform>> = {
  'fx-charge': { opacity: 0 },
  'fx-slam': { opacity: 0 },
  'fx-listen': { opacity: 0 },
  // tool arms stay folded away inside the shell
  'tool-left': { opacity: 0, scale: 0.25 },
  'tool-right': { opacity: 0, scale: 0.25 },
  // eyelids sit fully above the eye (hidden) unless a pose lowers them
  'lid-left': { y: -30 },
  'lid-right': { y: -30 },
}

export const POSE_NAMES = [
  'pile',
  'waking',
  'standing',
  'flying',
  'reaching',
  'listening',
  'charging',
  'slam',
  'sitting',
] as const

export type PoseName = (typeof POSE_NAMES)[number]

export const POSES: Record<PoseName, Pose> = {
  pile: {
    label: 'Pile of parts',
    note: 'Not built yet: every part lies in a heap.',
    light: 'off',
    parts: {
      body: { y: 46, x: -4 },
      shell: { x: -35, y: -6, rotation: -100 },
      head: { x: 44, y: 78, rotation: 22 },
      'eye-left': { scaleY: 0.1 },
      'eye-right': { scaleY: 0.1 },
      mouth: { opacity: 0 },
      'antenna-left': { rotation: -70 },
      'antenna-left-tip': { rotation: -40 },
      'antenna-right': { rotation: 40 },
      'antenna-right-tip': { rotation: 60 },
      'arm-left': { x: -68, y: 34, rotation: -70 },
      'arm-right': { x: 56, y: 58, rotation: 112 },
      'hand-left': { rotation: 30 },
      'hand-right': { rotation: -20 },
      'leg-left': { x: -62, y: 2, rotation: -86 },
      'foot-left': { x: 14, rotation: 86 },
      'leg-right': { x: -30, y: -88, rotation: 165 },
      'wing-upper-left': { x: -18, y: 58, rotation: 50 },
      'wing-upper-right': { x: 30, y: -6, rotation: -90 },
      'wing-lower-left': { x: -34, y: -14, rotation: 74 },
      'wing-lower-right': { x: 20, y: 50, rotation: 150 },
      shadow: { scaleX: 1.9 },
    },
    followThrough: {},
  },

  waking: {
    label: 'Waking up',
    note: 'Sitting up, rubbing one eye, light still low.',
    light: 'soft',
    parts: {
      body: { y: 42 },
      head: { rotation: 10, y: 2 },
      'lid-left': { y: -5, rotation: -6 },
      'eye-right': { scaleY: 0.15 },
      'pupil-left': { y: 3 },
      'pupil-right': { y: 3 },
      mouth: { scaleX: 0.6, scaleY: 0.3 },
      'antenna-left': { rotation: -35 },
      'antenna-left-tip': { rotation: -25 },
      'antenna-right': { rotation: 35 },
      'antenna-right-tip': { rotation: 25 },
      'arm-left': { rotation: 20 },
      'arm-right': { rotation: -178 },
      'hand-right': { rotation: 20 },
      // legs point towards us: squash the leg, un-squash the foot (1 / 0.3)
      'leg-left': { scaleY: 0.3, rotation: 10 },
      'leg-right': { scaleY: 0.3, rotation: -10 },
      'foot-left': { y: -50, scaleY: 3.333 },
      'foot-right': { y: -50, scaleY: 3.333 },
      'wing-upper-left': { rotation: -8 },
      'wing-lower-left': { rotation: -6 },
      'wing-upper-right': { rotation: 8 },
      'wing-lower-right': { rotation: 6 },
      shadow: { scaleX: 1.2 },
    },
    followThrough: { 'antenna-left': -10, 'antenna-right': 10 },
  },

  standing: {
    label: 'Standing',
    note: 'Ready and proud. The default pose.',
    light: 'normal',
    parts: {
      head: { rotation: -3 },
      'arm-left': { rotation: 8 },
      'arm-right': { rotation: -8 },
    },
    followThrough: {
      'antenna-left': 12,
      'antenna-left-tip': 18,
      'antenna-right': -12,
      'antenna-right-tip': -18,
      'wing-upper-left': 12,
      'wing-upper-right': -12,
      'wing-lower-left': 8,
      'wing-lower-right': -8,
    },
  },

  flying: {
    label: 'Flying',
    note: 'Wings open, feet dangling, antennae swept back.',
    light: 'normal',
    parts: {
      body: { y: -24, rotation: -4 },
      'wing-upper-left': { rotation: 78 },
      'wing-lower-left': { rotation: 36 },
      'wing-upper-right': { rotation: -78 },
      'wing-lower-right': { rotation: -36 },
      'arm-left': { rotation: 55 },
      'arm-right': { rotation: -55 },
      'hand-left': { rotation: -20 },
      'hand-right': { rotation: 20 },
      'leg-left': { rotation: 10 },
      'leg-right': { rotation: -6 },
      'foot-left': { rotation: 25 },
      'foot-right': { rotation: -15 },
      'antenna-left': { rotation: -18 },
      'antenna-left-tip': { rotation: -14 },
      'antenna-right': { rotation: 18 },
      'antenna-right-tip': { rotation: 14 },
      'pupil-left': { y: -2 },
      'pupil-right': { y: -2 },
      mouth: { scale: 1.1 },
      shadow: { scale: 0.55, opacity: 0.5 },
    },
    followThrough: {
      'antenna-left': -14,
      'antenna-left-tip': -18,
      'antenna-right': 14,
      'antenna-right-tip': 18,
      'wing-upper-left': 20,
      'wing-lower-left': 14,
      'wing-upper-right': -20,
      'wing-lower-right': -14,
    },
  },

  reaching: {
    label: 'Reaching',
    note: 'On tiptoe, stretching one arm up high.',
    light: 'normal',
    parts: {
      body: { rotation: 6, y: -8, x: -4 },
      // telescoping arm: stretch the arm, un-stretch the hand (1 / 1.5)
      'arm-right': { rotation: -146, scaleY: 1.5 },
      'hand-right': { scaleY: 0.667 },
      'arm-left': { rotation: 35 },
      head: { rotation: 12 },
      'pupil-left': { x: 4, y: -4 },
      'pupil-right': { x: 4, y: -4 },
      'leg-left': { rotation: -6 },
      'foot-right': { rotation: -25 },
      shadow: { scaleX: 0.85 },
      'antenna-left': { rotation: -5 },
      'antenna-left-tip': { rotation: -10 },
      'antenna-right': { rotation: 12 },
      'antenna-right-tip': { rotation: 18 },
      'wing-upper-left': { rotation: 10 },
    },
    followThrough: { 'antenna-left': -8, 'antenna-right': -8, 'antenna-right-tip': -12 },
  },

  listening: {
    label: 'Listening',
    note: 'Antennae extended, head tilted, hand to the side of the head.',
    light: 'soft',
    parts: {
      head: { rotation: -10 },
      'antenna-left': { rotation: -10 },
      'antenna-right': { rotation: 10 },
      'antenna-left-tip': { x: -4, y: -15 },
      'antenna-right-tip': { x: 4, y: -15 },
      'pupil-left': { x: -4, y: -1 },
      'pupil-right': { x: -4, y: -1 },
      'eye-left': { scale: 1.08 },
      'eye-right': { scale: 1.08 },
      mouth: { scaleX: 0.7 },
      'arm-left': { rotation: 125 },
      'hand-left': { rotation: 40 },
      'arm-right': { rotation: 4 },
      'fx-listen': { opacity: 1 },
    },
    followThrough: { 'antenna-left-tip': 12, 'antenna-right-tip': -12 },
  },

  charging: {
    label: 'Charging up',
    note: 'Fists in, feet planted, power building.',
    light: 'blazing',
    parts: {
      body: { y: 8 },
      head: { y: 4 },
      'arm-left': { rotation: -28 },
      'arm-right': { rotation: 28 },
      'hand-left': { scale: 0.85, rotation: 10 },
      'hand-right': { scale: 0.85, rotation: -10 },
      // lids slanted in: a determined look
      'lid-left': { y: -11, rotation: 18 },
      'lid-right': { y: -11, rotation: -18 },
      'pupil-left': { y: -2 },
      'pupil-right': { y: -2 },
      mouth: { scaleX: 0.7, scaleY: 0.4 },
      'antenna-left': { rotation: 12 },
      'antenna-left-tip': { rotation: 14 },
      'antenna-right': { rotation: -12 },
      'antenna-right-tip': { rotation: -14 },
      'wing-upper-left': { rotation: 38 },
      'wing-lower-left': { rotation: 22 },
      'wing-upper-right': { rotation: -38 },
      'wing-lower-right': { rotation: -22 },
      'leg-left': { rotation: 12 },
      'leg-right': { rotation: -12 },
      'foot-left': { rotation: -12 },
      'foot-right': { rotation: 12 },
      'fx-charge': { opacity: 1 },
    },
    followThrough: { 'antenna-left-tip': -10, 'antenna-right-tip': 10, 'wing-upper-left': 12, 'wing-upper-right': -12 },
  },

  slam: {
    label: 'Giant ground slam',
    note: 'Crouched low, both fists into the ground, shockwave out.',
    light: 'blazing',
    parts: {
      body: { y: 34 },
      head: { y: 4 },
      'lid-left': { y: -13, rotation: 22 },
      'lid-right': { y: -13, rotation: -22 },
      'pupil-left': { y: -1 },
      'pupil-right': { y: -1 },
      mouth: { scaleX: 0.8, scaleY: 0.15 },
      // longer reach: stretch the arm, un-stretch the hand (1 / 1.25)
      'arm-left': { rotation: 18, scaleY: 1.25 },
      'arm-right': { rotation: -18, scaleY: 1.25 },
      'hand-left': { scaleY: 0.8 },
      'hand-right': { scaleY: 0.8 },
      // deep squat: squash the leg, un-squash the foot (1 / 0.45)
      'leg-left': { x: -8, scaleY: 0.45 },
      'leg-right': { x: 8, scaleY: 0.45 },
      'foot-left': { y: -34, scaleY: 2.222 },
      'foot-right': { y: -34, scaleY: 2.222 },
      'wing-upper-left': { rotation: 60 },
      'wing-lower-left': { rotation: 40 },
      'wing-upper-right': { rotation: -60 },
      'wing-lower-right': { rotation: -40 },
      'antenna-left': { rotation: -30 },
      'antenna-left-tip': { rotation: -20 },
      'antenna-right': { rotation: 30 },
      'antenna-right-tip': { rotation: 20 },
      'fx-slam': { opacity: 1 },
      shadow: { scaleX: 1.4 },
    },
    followThrough: {
      'antenna-left': 25,
      'antenna-left-tip': 30,
      'antenna-right': -25,
      'antenna-right-tip': -30,
      'wing-upper-left': -25,
      'wing-upper-right': 25,
    },
  },

  sitting: {
    label: 'Sitting',
    note: 'Sitting on the ground, relaxed and happy.',
    light: 'normal',
    parts: {
      body: { y: 42 },
      head: { rotation: 6 },
      'pupil-left': { y: 1 },
      'pupil-right': { y: 1 },
      mouth: { scale: 1.1 },
      'arm-left': { rotation: 16 },
      'arm-right': { rotation: -16 },
      // legs point towards us: squash the leg, un-squash the foot (1 / 0.3)
      'leg-left': { scaleY: 0.3, rotation: 12 },
      'leg-right': { scaleY: 0.3, rotation: -12 },
      'foot-left': { y: -50, scaleY: 3.333 },
      'foot-right': { y: -50, scaleY: 3.333 },
      'antenna-left': { rotation: -6 },
      'antenna-left-tip': { rotation: -10 },
      'antenna-right': { rotation: 6 },
      'antenna-right-tip': { rotation: 10 },
      'wing-upper-left': { rotation: 6 },
      'wing-upper-right': { rotation: -6 },
      shadow: { scaleX: 1.2 },
    },
    followThrough: { 'antenna-left': 8, 'antenna-right': -8 },
  },
}
