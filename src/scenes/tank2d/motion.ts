import { stageProgress, type FishState } from '../../sim/fish'

export interface Swimmer {
  x: number
  y: number
  vx: number
}

export interface Bounds {
  w: number
  h: number
}

/** Move horizontally, turn around at the side walls, keep y inside the tank. */
export function swimStep(s: Swimmer, dtMs: number, bounds: Bounds): Swimmer {
  let x = s.x + (s.vx * dtMs) / 1000
  let vx = s.vx
  if (x <= 0) {
    x = 0
    vx = Math.abs(vx)
  } else if (x >= bounds.w) {
    x = bounds.w
    vx = -Math.abs(vx)
  }
  const y = Math.min(bounds.h, Math.max(0, s.y))
  return { x, y, vx }
}

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** A repeatable starting position and speed for one fish, derived from its id. */
export function initialSwimmer(fishId: string, bounds: Bounds): Swimmer {
  const h = hash(fishId)
  const x = ((h % 1000) / 1000) * bounds.w
  const y = bounds.h * 0.15 + (((h >>> 10) % 1000) / 1000) * bounds.h * 0.6
  const speed = 20 + ((h >>> 20) % 40)
  return { x, y, vx: h & 1 ? speed : -speed }
}

/** Drawing size relative to an adult: egg is tiny, then it grows continuously to 1. */
export function growthScale(fish: FishState): number {
  const p = stageProgress(fish)
  switch (fish.stage) {
    case 'egg': return 0.15
    case 'fry': return 0.3 + 0.2 * p
    case 'juvenile': return 0.5 + 0.5 * p
    case 'adult': return 1
  }
}
