// ─────────────────────────────────────────────────────────────
//  Icon and hover colour for each skill chip.
//  The skill TEXT lives in resume.ts; this file only maps that text
//  to an icon. Keys must match the text in resume.ts exactly.
//
//  Brand logos: `simple-icons` (CC0), with each brand's own colour.
//  No brand logo (or none in the package, like Java and Azure):
//  a generic `lucide-react` icon with a theme colour. Never a fake logo.
// ─────────────────────────────────────────────────────────────

import type { SimpleIcon } from 'simple-icons'
import {
  siExpress,
  siGit,
  siGithub,
  siGithubactions,
  siJavascript,
  siKeras,
  siNodedotjs,
  siPython,
  siTensorflow,
} from 'simple-icons'
import {
  AudioLines,
  AudioWaveform,
  Binary,
  Brain,
  BrainCircuit,
  Cloud,
  CloudCog,
  Coffee,
  Database,
  FileText,
  Network,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { jarvis, sky, ui } from './theme'

export type SkillIcon =
  | { kind: 'brand'; icon: SimpleIcon } // hover colour = the brand's own colour
  | { kind: 'generic'; icon: LucideIcon; color: string }

// Theme colours for the generic icons, by kind of skill.
const generic = {
  ai: sky.violet[1],
  audio: jarvis.wingEdge,
  text: jarvis.glow,
  data: jarvis.shellShade,
  web: jarvis.metal,
  cloud: sky.storm[1],
  devops: jarvis.feet,
  language: jarvis.feet,
}

const brand = (icon: SimpleIcon): SkillIcon => ({ kind: 'brand', icon })
const gen = (icon: LucideIcon, color: string): SkillIcon => ({ kind: 'generic', icon, color })

export const skillIcons: Record<string, SkillIcon> = {
  // Languages
  Python: brand(siPython),
  JavaScript: brand(siJavascript),
  SQL: gen(Database, generic.data),
  'Java (basic)': gen(Coffee, generic.language), // the Java logo isn't in simple-icons

  // AI and deep learning
  TensorFlow: brand(siTensorflow),
  Keras: brand(siKeras),
  'LSTM networks': gen(BrainCircuit, generic.ai),
  T5: gen(Brain, generic.ai), // a model, not a brand with its own logo
  'LLM fine-tuning': gen(Sparkles, generic.ai),
  'LoRA / QLoRA': gen(SlidersHorizontal, generic.ai),
  '4-bit quantization': gen(Binary, generic.ai),

  // NLP and audio
  'Text summarization': gen(FileText, generic.text),
  'MFCC feature extraction': gen(AudioWaveform, generic.audio),
  'Speech emotion classification': gen(AudioLines, generic.audio),

  // Backend and databases
  'Node.js': brand(siNodedotjs),
  Express: brand(siExpress),
  'REST APIs': gen(Network, generic.web),
  // The MySQL logo is a thin-outline dolphin over a wordmark: too faint at chip size, even cropped.
  MySQL: gen(Database, generic.data),

  // Cloud and DevOps (Azure logos aren't in simple-icons)
  'Azure Static Web Apps': gen(Cloud, generic.cloud),
  'Azure App Service': gen(CloudCog, generic.cloud),
  'Azure Database for MySQL': gen(Database, generic.cloud),
  'GitHub Actions': brand(siGithubactions),
  'CI/CD': gen(RefreshCw, generic.devops),
  Git: brand(siGit),
  GitHub: brand(siGithub),
}

/** Used for a skill added to resume.ts without an entry here. */
export const fallbackIcon: SkillIcon = gen(Sparkles, generic.ai)

// ── readable text on the hover colour ──────────────────────────

function luminance(hex: string) {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two colours (1 to 21). */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Mix a colour toward white (amount > 0) or black (amount < 0). */
function mix(hex: string, amount: number) {
  const n = hex.replace('#', '')
  const target = amount > 0 ? 255 : 0
  const a = Math.abs(amount)
  return (
    '#' +
    [0, 2, 4]
      .map((i) => Math.round(parseInt(n.slice(i, i + 2), 16) * (1 - a) + target * a))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  )
}

const MIN_CONTRAST = 4.5 // WCAG AA for normal text

/**
 * Hover colours for a skill: the fill, and whichever of ink / white reads
 * better on it. If even the better one is below 4.5:1 (Git's red is), the
 * fill is nudged lighter (for ink) or darker (for white) just until it passes.
 */
export function chipColors(skill: string) {
  const s = skillIcons[skill] ?? fallbackIcon
  let bg = s.kind === 'brand' ? `#${s.icon.hex}` : s.color
  const fg = contrast(bg, ui.ink) >= contrast(bg, ui.white) ? ui.ink : ui.white
  const original = bg
  for (let step = 1; contrast(bg, fg) < MIN_CONTRAST && step <= 20; step++) {
    bg = mix(original, (fg === ui.ink ? 1 : -1) * step * 0.02)
  }
  return { bg, fg, ratio: contrast(bg, fg) }
}
