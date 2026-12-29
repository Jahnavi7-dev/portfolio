// ─────────────────────────────────────────────────────────────
//  Jarvis's colours and the sky colours, in one place.
//  Change a hex value here and every drawing of Jarvis updates.
// ─────────────────────────────────────────────────────────────

export const jarvis = {
  shell: '#5EE6B8', // mint-green shell
  shellShade: '#2FB98D', // darker mint for shading / panel edges
  shellHighlight: '#B8FBE2', // rim light on the shell
  outline: '#0E2A2F', // line colour for strong silhouettes
  face: '#123A40', // visor / face plate behind the eyes
  eye: '#F4FFFB', // eye whites
  pupil: '#0E2A2F',
  glass: '#FFF6D6', // lantern glass
  glow: '#FFC94D', // warm belly light
  glowCore: '#FFF3B0', // brightest centre of the light
  wing: '#BDF5FF', // wing panels (semi-transparent in the drawing)
  wingEdge: '#7FD8E8',
  metal: '#8FA3B5', // arms, hands, joints
  feet: '#FF8A3D', // tangerine feet
  antennaTip: '#FFC94D',
}

// The sky tells the time of night, scene by scene.
export const sky = {
  midnight: ['#070B24', '#121A4A'], // assembly
  violet: ['#1A0F3D', '#3B1F6E'], // trackly / reader / listener
  storm: ['#1B1F2A', '#3A4152'], // giant mode
  trail: ['#05081A', '#0F1638'], // firefly trail
  sunrise: ['#FF7A59', '#FFC65C'], // contact
}

// Text colours for UI pieces (the same values as --color-ink / white in index.css).
export const ui = {
  ink: '#151A33',
  white: '#FFFFFF',
}

// Stars, shared by every sky.
export const skyArt = {
  star: '#FFF8E7',
  starWarm: '#FFE29A',
}

// The assembly room: wall, window, city, workbench and laptop.
export const room = {
  wall: ['#161E4D', '#0D1336'], // gradient, top to bottom
  outline: '#070A1F',
  frame: '#2B3270', // window frame
  frameLight: '#5A64B8', // rim light on the frame
  sill: '#3A4290',
  cityFar: '#26306E',
  cityNear: '#1A2156',
  cityWindow: '#FFC94D',
  moon: '#FFF3C4',
  benchTop: '#B8794A',
  benchTopLight: '#E2A06A', // rim light on the bench edge
  benchFront: '#7A4A2B',
  benchShade: '#5A3520',
  laptop: '#AEB9CF',
  laptopShade: '#6F7A96',
  screen: '#7FE7FF', // glowing laptop screen
  screenLine: '#0E2A2F',
}

// Giant mode (skills scene): storm clouds, rocky ground, and the crack of light.
export const stormArt = {
  cloudFar: '#4A5266',
  cloudNear: '#2B3140',
  cloudRim: '#7D879C', // light catching the top edge of the near clouds
  ground: '#12151D',
  groundTop: '#343C4D', // rim along the ground's edge
  crackGlow: jarvis.glow,
  crackCore: jarvis.glowCore,
  flash: jarvis.glowCore, // the impact flash
  dizzyStar: skyArt.starWarm,
}

// The project scenes: Trackly's app window and deploy path, Reader's dot field, Listener's sound wave.
export const projectArt = {
  window: '#141A3D',
  windowBar: '#232B5E',
  windowEdge: '#5A64B8',
  card: '#1F2754',
  cardLine: '#3A4690',
  placeholder: '#8E9AD8', // stand-in lines and dots in the mock-ups
  accents: [jarvis.shell, jarvis.glow, jarvis.feet, jarvis.wingEdge],
  node: '#1A1440',
  nodeEdge: '#6A5AC0',
  beam: jarvis.glow,
  beamCore: jarvis.glowCore,
  dot: '#4E3F96',
  dotLit: jarvis.glowCore,
  dotGlow: jarvis.glow,
  wave: jarvis.wingEdge,
}

// Belly-light colours for the 7 emotions in the listener scene.
export const emotionColors: Record<string, string> = {
  angry: '#FF4D4D',
  disgust: '#8BC34A',
  fear: '#9C6BFF',
  happy: '#FFC94D',
  neutral: '#CFD8DC',
  'pleasant surprise': '#FF8AD8',
  sad: '#4DA3FF',
}

// The firefly trail (education): dark hills, fireflies, the glowing trail and its milestones.
export const trailArt = {
  hillFar: '#0D1538',
  hillNear: '#070B22',
  hillRim: '#22306A', // moonlight on the hill tops
  firefly: '#E8FF9A',
  fireflyGlow: '#C8F560',
  dot: '#3A4A8A', // the trail ahead, not lit yet
  dotLit: jarvis.glowCore,
  dotGlow: jarvis.glow,
  node: '#141C45',
  nodeEdge: '#5A64B8',
  nodeLit: jarvis.glow,
}

// "When I'm not coding": the ledge Jarvis watches from. Our own colours only.
export const fanArt = {
  ledge: '#121A42',
  ledgeTop: '#2B3A78',
}

// The sunrise (contact): the sun, the city skyline and its windows.
export const sunriseArt = {
  sun: '#FFE08A',
  sunCore: '#FFF6D6',
  sunGlow: '#FFB35C',
  skylineFar: '#6E3B63',
  skylineNear: '#2E1A3A',
  roofEdge: '#8A4F72',
  window: jarvis.glow,
}
