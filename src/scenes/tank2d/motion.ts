import { stageProgress, type FishState } from '../../sim/fish'

export interface Swimmer {
  x: number
  y: number
  vx: number
  /** Milliseconds of dashing left after being teased. */
  boost?: number
  /** The height a teased fish drifts towards. */
  ty?: number
}

/** How near a tap on the glass must be for a fish to notice. */
export const TEASE_RADIUS_PX = 150
const BOOST_MS = 1500
const BOOST_SPEED = 2.2
const DRIFT_PX_PER_S = 160

/** A tap on the glass at (px, py): a fish close enough turns towards it and dashes. */
export function teaseAt(s: Swimmer, px: number, py: number, radius: number): Swimmer {
  if (Math.hypot(px - s.x, py - s.y) > radius) return s
  const speed = Math.abs(s.vx)
  const vx = px === s.x ? s.vx : px > s.x ? speed : -speed
  return { ...s, vx, boost: BOOST_MS, ty: py }
}

export interface Bounds {
  w: number
  h: number
}

/** Move horizontally, turn around at the side walls, keep y inside the tank. A teased fish dashes and drifts towards the tap. */
export function swimStep(s: Swimmer, dtMs: number, bounds: Bounds): Swimmer {
  const boosted = (s.boost ?? 0) > 0
  const speedMul = boosted ? BOOST_SPEED : 1
  let x = s.x + (s.vx * speedMul * dtMs) / 1000
  let vx = s.vx
  if (x <= 0) {
    x = 0
    vx = Math.abs(vx)
  } else if (x >= bounds.w) {
    x = bounds.w
    vx = -Math.abs(vx)
  }
  let y = s.y
  if (boosted && s.ty !== undefined) {
    const reach = (DRIFT_PX_PER_S * dtMs) / 1000
    y = Math.abs(s.ty - y) <= reach ? s.ty : y + Math.sign(s.ty - y) * reach
  }
  y = Math.min(bounds.h, Math.max(0, y))
  const out: Swimmer = { x, y, vx }
  const left = (s.boost ?? 0) - dtMs
  if (left > 0) {
    out.boost = left
    out.ty = s.ty
  }
  return out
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
