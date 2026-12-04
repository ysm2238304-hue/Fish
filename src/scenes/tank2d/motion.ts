import type { AnimType } from '../../data/types'
import { stageProgress, type FishState } from '../../sim/fish'

export interface Swimmer {
  x: number
  y: number
  vx: number
  /** Milliseconds of dashing left after being teased. */
  boost?: number
  /** The height a teased fish drifts towards. */
  ty?: number
  /** The height an idle fish is drifting towards, and the milliseconds before it picks another. */
  wy?: number
  wt?: number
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

const WANDER_PX_PER_S = 30

/**
 * Move horizontally, turn around at the side walls, keep y inside the tank. A teased fish dashes and drifts towards the tap.
 * With a `band` (the heights this kind of fish lives at) an idle fish also drifts gently up and down between places in it.
 */
export function swimStep(s: Swimmer, dtMs: number, bounds: Bounds, band?: { min: number; max: number }, rand: () => number = Math.random): Swimmer {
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
  let wy = s.wy
  let wt = s.wt
  if (band && !boosted) {
    wt = (wt ?? 0) - dtMs
    if (wy === undefined || wt <= 0 || Math.abs(wy - y) < 2) {
      wy = band.min + rand() * (band.max - band.min)
      wt = 2500 + rand() * 3500
    }
    const reach = (Math.min(WANDER_PX_PER_S, Math.abs(wy - y) * 0.8 + 4) * dtMs) / 1000
    y = Math.abs(wy - y) <= reach ? wy : y + Math.sign(wy - y) * reach
  }
  y = Math.min(bounds.h, Math.max(0, y))
  const out: Swimmer = { x, y, vx }
  if (band) {
    out.wy = wy
    out.wt = wt
  }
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

export interface AnimStyle {
  /** Swimming speed relative to an ordinary fish. */
  speed: number
  /** The band of the tank (fractions of its height, 0 = top) the fish lives in. */
  yMin: number
  yMax: number
  /** Up-and-down drift in pixels, and how fast (cycles per second). */
  bobPx: number
  bobHz: number
}

const STYLES: Record<AnimType, AnimStyle> = {
  swim: { speed: 1, yMin: 0.15, yMax: 0.75, bobPx: 0, bobHz: 0 },
  bottom: { speed: 0.45, yMin: 0.76, yMax: 0.84, bobPx: 3, bobHz: 0.3 },
  upright: { speed: 0.35, yMin: 0.2, yMax: 0.65, bobPx: 10, bobHz: 0.22 },
  jelly: { speed: 0.25, yMin: 0.2, yMax: 0.65, bobPx: 36, bobHz: 0.12 },
  glass_stick: { speed: 0.05, yMin: 0.3, yMax: 0.8, bobPx: 40, bobHz: 0.04 },
}

export function animStyle(anim: AnimType): AnimStyle {
  return STYLES[anim]
}

/** How far this kind of fish swings its tail, as a fraction of its picture's size (0: it does not swim like a fish). */
export function tailAmp(anim: AnimType): number {
  return { swim: 0.09, bottom: 0.06, upright: 0.05, jelly: 0.03, glass_stick: 0 }[anim]
}

/** The heights (pixels) an idle fish of this kind drifts between, or undefined for one that stays where it is. */
export function wanderBand(anim: AnimType, tankHeight: number): { min: number; max: number } | undefined {
  if (anim === 'glass_stick') return undefined
  const st = STYLES[anim]
  return { min: tankHeight * st.yMin, max: tankHeight * st.yMax }
}

/** A repeatable starting position and speed for one fish, derived from its id and how it moves. */
export function initialSwimmer(fishId: string, bounds: Bounds, anim: AnimType = 'swim'): Swimmer {
  const h = hash(fishId)
  const st = STYLES[anim]
  const u = ((h >>> 10) % 1000) / 1000
  const y = bounds.h * (st.yMin + u * (st.yMax - st.yMin))
  const speed = (20 + ((h >>> 20) % 40)) * st.speed
  if (anim === 'glass_stick') return { x: h & 1 ? bounds.w * 0.14 : bounds.w * 0.86, y, vx: h & 2 ? 1 : -1 }
  const x = ((h % 1000) / 1000) * bounds.w
  return { x, y, vx: h & 1 ? speed : -speed }
}

/** How far (pixels, up positive down) a fish of this type has drifted off its resting height at time `tMs`. */
export function bobOffset(anim: AnimType, tMs: number, fishId: string): number {
  const st = STYLES[anim]
  if (st.bobPx === 0) return 0
  const phase = ((hash(fishId) >>> 4) % 628) / 100
  return Math.sin((tMs / 1000) * st.bobHz * Math.PI * 2 + phase) * st.bobPx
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
