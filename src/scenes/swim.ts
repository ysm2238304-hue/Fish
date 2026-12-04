/**
 * What makes a flat fish picture look like it swims, shared by the 2D tank and the 3D hall:
 * a tail that beats, a body that turns over instead of flipping, and wandering instead of a fixed orbit.
 */

export interface V3 {
  x: number
  y: number
  z: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** The tail's beat phase (radians) after `dtMs`: faster the faster the fish swims (`speedFrac` 0..1), and always continuous. */
export function tailPhaseStep(phase: number, speedFrac: number, dtMs: number): number {
  const hz = 0.9 + 1.8 * clamp(speedFrac, 0, 1)
  return phase + 2 * Math.PI * hz * (dtMs / 1000)
}

/**
 * How far (as a fraction of the picture's height, at most `amp`) the body at `u` of its length is pushed sideways:
 * `u` = 0 at the head, 1 at the tail. The head stays put; the wave grows towards the tail and travels along it.
 */
export function bendOffset(u: number, phase: number, amp: number): number {
  return amp * u * u * Math.sin(phase - 2.2 * u) + 0
}

/** The push for each of `n` equal slices of a picture that faces right (the head is the last slice, the tail the first). */
export function sliceOffsets(n: number, phase: number, amp: number): number[] {
  return Array.from({ length: n }, (_, i) => bendOffset(1 - (i + 0.5) / n, phase, amp))
}

const TURN_MS = 300

/** The picture's width factor (1 = facing right as drawn, -1 = mirrored) easing towards `want`: a turn takes about 300 ms and passes through 0. */
export function stepTurn(scaleX: number, want: 1 | -1, dtMs: number): number {
  const gap = want - scaleX
  const step = Math.min(Math.abs(gap), (dtMs * 2) / TURN_MS)
  return scaleX + Math.sign(gap) * step
}

export interface WanderBox {
  min: V3
  max: V3
}

export interface WanderState {
  pos: V3
  vel: V3
  target: V3
  /** Milliseconds until it picks somewhere else even without arriving. */
  retargetMs: number
}

/** The part of the box a fish centre may be in: the box less `margin` all round (a box too small for that gives its middle). */
function inner(box: WanderBox, margin: number, k: keyof V3): [number, number] {
  const lo = box.min[k] + margin
  const hi = box.max[k] - margin
  if (lo <= hi) return [lo, hi]
  const mid = (box.min[k] + box.max[k]) / 2
  return [mid, mid]
}

function pick(box: WanderBox, margin: number, rand: () => number): V3 {
  const at = (k: keyof V3) => {
    const [lo, hi] = inner(box, margin, k)
    return lo + rand() * (hi - lo)
  }
  return { x: at('x'), y: at('y'), z: at('z') }
}

export function initWander(box: WanderBox, margin: number, rand: () => number): WanderState {
  return { pos: pick(box, margin, rand), vel: { x: 0, y: 0, z: 0 }, target: pick(box, margin, rand), retargetMs: 3000 + rand() * 4000 }
}

/**
 * Swim on: head for the target, speeding up from rest and slowing as it nears, then choose somewhere new.
 * `speedMax` is metres per second; `margin` keeps the fish centre that far from the walls of the box.
 */
export function stepWander(s: WanderState, box: WanderBox, margin: number, speedMax: number, dtMs: number, rand: () => number): WanderState {
  if (!(dtMs > 0)) return s
  let target = s.target
  let retargetMs = s.retargetMs - dtMs
  let d = { x: target.x - s.pos.x, y: target.y - s.pos.y, z: target.z - s.pos.z }
  let dist = Math.hypot(d.x, d.y, d.z)
  if (dist < 0.12 || retargetMs <= 0) {
    target = pick(box, margin, rand)
    retargetMs = 3000 + rand() * 4000
    d = { x: target.x - s.pos.x, y: target.y - s.pos.y, z: target.z - s.pos.z }
    dist = Math.hypot(d.x, d.y, d.z)
  }
  const pace = dist > 1e-9 ? (speedMax * (0.35 + 0.65 * Math.min(1, dist / 0.5))) / dist : 0
  const k = 1 - Math.exp(-dtMs / 450)
  const vel = {
    x: s.vel.x + (d.x * pace - s.vel.x) * k,
    y: s.vel.y + (d.y * pace - s.vel.y) * k,
    z: s.vel.z + (d.z * pace - s.vel.z) * k,
  }
  const pos = { x: s.pos.x + (vel.x * dtMs) / 1000, y: s.pos.y + (vel.y * dtMs) / 1000, z: s.pos.z + (vel.z * dtMs) / 1000 }
  for (const key of ['x', 'y', 'z'] as const) {
    const [lo, hi] = inner(box, margin, key)
    if (pos[key] < lo || pos[key] > hi) {
      pos[key] = clamp(pos[key], lo, hi)
      vel[key] = 0
    }
  }
  return { pos, vel, target, retargetMs }
}
