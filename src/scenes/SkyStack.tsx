// ─────────────────────────────────────────────────────────────
//  The sky behind the whole page: one fixed layer per time of night,
//  stacked in story order. Each later layer fades in over the earlier
//  ones (opacity only), so the colour changes smoothly with the scroll
//  and there is never an edge between scenes.
//
//    midnight  always there (assembly)
//    violet    fades in as Trackly slides up
//    storm     fades in during Giant mode (its own timeline)
//    trail     fades in as the firefly trail slides up
//    sunrise   fades in during the last scene (its own timeline)
//
//  With reduced motion this is hidden and every scene draws its own sky.
// ─────────────────────────────────────────────────────────────

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Sky, type SkyName } from './Sky'
import { setUpLater } from './Scene'

gsap.registerPlugin(ScrollTrigger)

const LAYERS: { name: SkyName; stars: boolean }[] = [
  { name: 'midnight', stars: true },
  { name: 'violet', stars: true },
  { name: 'storm', stars: false },
  { name: 'trail', stars: true },
  { name: 'sunrise', stars: false },
]

/** A sky layer, for scenes that fade one in on their own timeline. */
export const skyLayer = (name: SkyName) => document.querySelector<HTMLElement>(`[data-sky="${name}"]`)

/** Fade a layer in while a section's top slides from the bottom of the screen to the top. */
const FADES: { name: SkyName; section: string }[] = [
  { name: 'violet', section: '#trackly' },
  { name: 'trail', section: '#education' },
]

export function SkyStack() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      // set up after the scenes (setUpLater keeps the order)
      return setUpLater(() => {
        const mm = gsap.matchMedia()
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          for (const { name, section } of FADES) {
            const layer = skyLayer(name)
            // the element itself: inside this hook, a selector would only search the sky
            const trigger = document.querySelector(section)
            if (!layer || !trigger) continue
            gsap.fromTo(
              layer,
              { opacity: 0 },
              {
                opacity: 1,
                ease: 'none',
                // after the scenes' own triggers, which add the pinned scroll space
                scrollTrigger: { trigger, start: 'top bottom', end: 'top top', scrub: 0.7, refreshPriority: -1 },
              },
            )
          }
          // pause the twinkling of layers nobody can see: transparent, or under a fully opaque one (scenes.css)
          const pauseHidden = () => {
            let covered = false
            for (const { name } of [...LAYERS].reverse()) {
              const layer = skyLayer(name)
              if (!layer) continue
              const opacity = Number(gsap.getProperty(layer, 'opacity'))
              layer.toggleAttribute('data-offscreen', covered || opacity < 0.02)
              if (opacity >= 0.99) covered = true
            }
          }
          let later = 0
          const onScrollEnd = () => {
            pauseHidden()
            clearTimeout(later)
            later = window.setTimeout(pauseHidden, 900) // once the scrubbed fades have caught up
          }
          ScrollTrigger.addEventListener('scrollEnd', onScrollEnd)
          ScrollTrigger.addEventListener('refresh', onScrollEnd)
          onScrollEnd()
          return () => {
            ScrollTrigger.removeEventListener('scrollEnd', onScrollEnd)
            ScrollTrigger.removeEventListener('refresh', onScrollEnd)
            clearTimeout(later)
            for (const { name } of LAYERS) skyLayer(name)?.removeAttribute('data-offscreen')
          }
        })
        return mm
      })
    },
    { scope: ref },
  )

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 motion-reduce:hidden">
      {LAYERS.map(({ name, stars }, i) => (
        <div key={name} data-sky={name} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
          <Sky name={name} stars={stars} />
        </div>
      ))}
    </div>
  )
}
