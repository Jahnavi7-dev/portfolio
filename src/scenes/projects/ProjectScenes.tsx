// ─────────────────────────────────────────────────────────────
//  The Projects section: three scroll scenes, one per project, in
//  resume order. The "Projects" h2 sits at the top of the first one,
//  so the top-bar link lands at the start of the Trackly scene.
// ─────────────────────────────────────────────────────────────

import { resume } from '../../data/resume'
import { ListenerScene } from './listener/ListenerScene'
import { ReaderScene } from './reader/ReaderScene'
import { TracklyScene } from './trackly/TracklyScene'

export function ProjectScenes() {
  const [trackly, reader, listener] = resume.projects
  return (
    <section id="projects" aria-labelledby="projects-title" className="wide:scroll-mt-[-4.5rem]">
      <TracklyScene project={trackly} />
      <ReaderScene project={reader} />
      <ListenerScene project={listener} />
    </section>
  )
}
