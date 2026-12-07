import { clampTo, type Point2, type Rect } from './layout'

/** How close to furniture the keeper's feet may come. */
export const KEEPER_RADIUS = 0.15

const CELL = 0.15

/** Can the keeper stand here: inside `bounds` and clear of every obstacle (grown by `margin`)? */
export function isFree(p: Point2, rects: readonly Rect[], bounds: Rect, margin: number = KEEPER_RADIUS): boolean {
  if (p.x < bounds.minX || p.x > bounds.maxX || p.z < bounds.minZ || p.z > bounds.maxZ) return false
  return !rects.some((r) => p.x > r.minX - margin && p.x < r.maxX + margin && p.z > r.minZ - margin && p.z < r.maxZ + margin)
}

/**
 * Walk by `delta` (metres): straight when clear; against furniture or the hall's edge only the part along each axis
 * that is free still happens, so the keeper slides along it. Never ends on a spot that is not free (unless it started on one).
 */
export function slideMove(pos: Point2, delta: Point2, rects: readonly Rect[], bounds: Rect): Point2 {
  const full = { x: pos.x + delta.x, z: pos.z + delta.z }
  if (isFree(full, rects, bounds)) return full
  const alongX = { x: pos.x + delta.x, z: pos.z }
  if (delta.x !== 0 && isFree(alongX, rects, bounds)) return alongX
  const alongZ = { x: pos.x, z: pos.z + delta.z }
  if (delta.z !== 0 && isFree(alongZ, rects, bounds)) return alongZ
  return pos
}

/** The free spot closest to `p` (p itself when it is free). Never throws: with nothing free it falls back to the nearest point in bounds. */
export function nearestFree(p: Point2, rects: readonly Rect[], bounds: Rect): Point2 {
  if (isFree(p, rects, bounds)) return p
  const steps = 48
  for (let r = 0.05; r <= 8; r += 0.05) {
    let best: Point2 | null = null
    let bestD = Infinity
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }
      if (!isFree(q, rects, bounds)) continue
      const d = Math.hypot(q.x - p.x, q.z - p.z)
      if (d < bestD) {
        best = q
        bestD = d
      }
    }
    if (best) return best
  }
  return clampTo(bounds, p)
}

interface Grid {
  bounds: Rect
  cols: number
  rows: number
  blocked: Uint8Array
}

const gridCache = new WeakMap<readonly Rect[], Grid>()

function rasterizeRect(blocked: Uint8Array, cols: number, rows: number, bounds: Rect, r: Rect, margin: number): void {
  // Cell (i, j) has x = bounds.minX + i * CELL, z = bounds.minZ + j * CELL
  // Blocked iff x > r.minX - margin && x < r.maxX + margin && z > r.minZ - margin && z < r.maxZ + margin
  const i0 = Math.max(0, Math.floor((r.minX - margin - bounds.minX) / CELL) + 1)
  const i1 = Math.min(cols - 1, Math.ceil((r.maxX + margin - bounds.minX) / CELL) - 1)
  if (i0 > i1) return
  const j0 = Math.max(0, Math.floor((r.minZ - margin - bounds.minZ) / CELL) + 1)
  const j1 = Math.min(rows - 1, Math.ceil((r.maxZ + margin - bounds.minZ) / CELL) - 1)
  if (j0 > j1) return
  for (let j = j0; j <= j1; j++) {
    const rowOff = j * cols
    for (let i = i0; i <= i1; i++) blocked[rowOff + i] = 1
  }
}

function gridFor(rects: readonly Rect[], bounds: Rect): Grid {
  const known = gridCache.get(rects)
  if (known && known.bounds === bounds) return known
  const cols = Math.floor((bounds.maxX - bounds.minX) / CELL) + 1
  const rows = Math.floor((bounds.maxZ - bounds.minZ) / CELL) + 1
  const blocked = new Uint8Array(cols * rows)
  for (let k = 0; k < rects.length; k++) {
    rasterizeRect(blocked, cols, rows, bounds, rects[k], KEEPER_RADIUS)
  }
  const g = { bounds, cols, rows, blocked }
  gridCache.set(rects, g)
  return g
}

// Module-level reusable scratch buffers to avoid ~500KB allocations per findPath / unreachable call
let scratchCap = 0
let scratchGScore = new Float64Array(0)
let scratchParent = new Int32Array(0)
let scratchClosed = new Uint8Array(0)
let scratchReached = new Uint8Array(0)
let scratchQueue = new Int32Array(0)

function ensureScratch(size: number): void {
  if (size <= scratchCap) return
  scratchCap = size
  scratchGScore = new Float64Array(size)
  scratchParent = new Int32Array(size)
  scratchClosed = new Uint8Array(size)
  scratchReached = new Uint8Array(size)
  scratchQueue = new Int32Array(size)
}

function lineClear(a: Point2, b: Point2, rects: readonly Rect[], bounds: Rect): boolean {
  const minX = Math.min(a.x, b.x) - KEEPER_RADIUS
  const maxX = Math.max(a.x, b.x) + KEEPER_RADIUS
  const minZ = Math.min(a.z, b.z) - KEEPER_RADIUS
  const maxZ = Math.max(a.z, b.z) + KEEPER_RADIUS
  if (minX + KEEPER_RADIUS < bounds.minX || maxX - KEEPER_RADIUS > bounds.maxX || minZ + KEEPER_RADIUS < bounds.minZ || maxZ - KEEPER_RADIUS > bounds.maxZ) {
    return false
  }
  // Pre-filter obstacles to only those overlapping the segment's expanded AABB
  const near: Rect[] = []
  for (let r = 0; r < rects.length; r++) {
    const o = rects[r]
    if (o.maxX > minX && o.minX < maxX && o.maxZ > minZ && o.minZ < maxZ) near.push(o)
  }
  if (near.length === 0) return true
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08))
  const dx = (b.x - a.x) / n
  const dz = (b.z - a.z) / n
  for (let k = 1; k <= n; k++) {
    const px = a.x + dx * k
    const pz = a.z + dz * k
    for (let r = 0; r < near.length; r++) {
      const o = near[r]
      if (px > o.minX - KEEPER_RADIUS && px < o.maxX + KEEPER_RADIUS && pz > o.minZ - KEEPER_RADIUS && pz < o.maxZ + KEEPER_RADIUS) {
        return false
      }
    }
  }
  return true
}

/**
 * The targets the keeper cannot walk to from `from`: one flood fill over the same grid the path finder uses, so asking
 * about dozens of targets costs about as much as asking about one. Pass a new `rects` array whenever the obstacles change.
 * When `extraRect` is supplied, it is rasterized onto a fast copy of the cached base grid without rebuilding `rects`.
 */
export function unreachable(
  from: Point2,
  targets: readonly Point2[],
  rects: readonly Rect[],
  bounds: Rect,
  extraRect?: Rect,
): Point2[] {
  const base = gridFor(rects, bounds)
  const { cols, rows } = base
  const size = cols * rows
  let blocked = base.blocked
  let allRects: readonly Rect[] = rects
  if (extraRect) {
    blocked = base.blocked.slice()
    rasterizeRect(blocked, cols, rows, bounds, extraRect, KEEPER_RADIUS)
    allRects = [...rects, extraRect]
  }
  ensureScratch(size)
  const reached = scratchReached
  reached.fill(0, 0, size)
  const queue = scratchQueue
  const cellOf = (p: Point2) => ({
    i: Math.min(cols - 1, Math.max(0, Math.round((p.x - bounds.minX) / CELL))),
    j: Math.min(rows - 1, Math.max(0, Math.round((p.z - bounds.minZ) / CELL))),
  })
  const s = cellOf(nearestFree(clampTo(bounds, from), allRects, bounds))
  const startCell = s.j * cols + s.i
  let tail = 0
  queue[tail++] = startCell
  reached[startCell] = 1
  for (let head = 0; head < tail; head++) {
    const cur = queue[head]
    const ci = cur % cols
    const cj = (cur - ci) / cols
    for (let dj = -1; dj <= 1; dj++) {
      const nj = cj + dj
      if (nj < 0 || nj >= rows) continue
      const rowOff = nj * cols
      for (let di = -1; di <= 1; di++) {
        if (di === 0 && dj === 0) continue
        const ni = ci + di
        if (ni < 0 || ni >= cols) continue
        const n = rowOff + ni
        if (reached[n] || blocked[n]) continue
        if (di !== 0 && dj !== 0 && (blocked[cj * cols + ni] || blocked[rowOff + ci])) continue // no cutting corners
        reached[n] = 1
        queue[tail++] = n
      }
    }
  }
  return targets.filter((t) => {
    const c = cellOf(nearestFree(clampTo(bounds, t), allRects, bounds))
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const i = c.i + di
        const j = c.j + dj
        if (i >= 0 && j >= 0 && i < cols && j < rows && reached[j * cols + i]) return false
      }
    }
    return true
  })
}

/** A minimal binary min-heap of [priority, node] pairs. */
class Heap {
  private pri: number[] = []
  private val: number[] = []
  get size(): number {
    return this.val.length
  }
  push(p: number, v: number): void {
    let i = this.val.length
    this.pri.push(p)
    this.val.push(v)
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (this.pri[parent] <= this.pri[i]) break
      this.swap(i, parent)
      i = parent
    }
  }
  pop(): number {
    const top = this.val[0]
    const lastP = this.pri.pop()!
    const lastV = this.val.pop()!
    if (this.val.length > 0) {
      this.pri[0] = lastP
      this.val[0] = lastV
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < this.val.length && this.pri[l] < this.pri[m]) m = l
        if (r < this.val.length && this.pri[r] < this.pri[m]) m = r
        if (m === i) break
        this.swap(i, m)
        i = m
      }
    }
    return top
  }
  private swap(a: number, b: number): void {
    ;[this.pri[a], this.pri[b]] = [this.pri[b], this.pri[a]]
    ;[this.val[a], this.val[b]] = [this.val[b], this.val[a]]
  }
}

/**
 * Waypoints (not including `from`) that walk around the furniture to `to`.
 * A target inside furniture ends at the nearest free spot instead; an unreachable target gives [].
 */
export function findPath(from: Point2, to: Point2, rects: readonly Rect[], bounds: Rect): Point2[] {
  const goal = nearestFree(clampTo(bounds, to), rects, bounds)
  const start = isFree(from, rects, bounds) ? from : nearestFree(clampTo(bounds, from), rects, bounds)
  const lead: Point2[] = start === from ? [] : [start] // a short hop out of furniture before the real path
  if (lineClear(start, goal, rects, bounds)) return [...lead, goal]

  const { cols, rows, blocked } = gridFor(rects, bounds)
  const size = cols * rows
  ensureScratch(size)
  const gScore = scratchGScore
  const parent = scratchParent
  const closed = scratchClosed
  gScore.fill(Infinity, 0, size)
  parent.fill(-1, 0, size)
  closed.fill(0, 0, size)

  const cellOf = (p: Point2) => ({
    i: Math.min(cols - 1, Math.max(0, Math.round((p.x - bounds.minX) / CELL))),
    j: Math.min(rows - 1, Math.max(0, Math.round((p.z - bounds.minZ) / CELL))),
  })
  const s = cellOf(start)
  const g = cellOf(goal)
  const idx = (i: number, j: number) => j * cols + i
  const startIdx = idx(s.i, s.j)
  const goalIdx = idx(g.i, g.j)
  const octile = (i: number, j: number) => {
    const dx = Math.abs(i - g.i)
    const dz = Math.abs(j - g.j)
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz)
  }
  const open = new Heap()
  gScore[startIdx] = 0
  open.push(octile(s.i, s.j), startIdx)
  let found = false
  while (open.size > 0) {
    const cur = open.pop()
    if (closed[cur]) continue
    closed[cur] = 1
    if (cur === goalIdx) {
      found = true
      break
    }
    const ci = cur % cols
    const cj = (cur - ci) / cols
    for (let dj = -1; dj <= 1; dj++) {
      const nj = cj + dj
      if (nj < 0 || nj >= rows) continue
      for (let di = -1; di <= 1; di++) {
        if (di === 0 && dj === 0) continue
        const ni = ci + di
        if (ni < 0 || ni >= cols) continue
        const n = idx(ni, nj)
        if (blocked[n] && n !== goalIdx) continue
        if (di !== 0 && dj !== 0 && (blocked[idx(ci + di, cj)] || blocked[idx(ci, cj + dj)])) continue // no cutting corners
        const cost = gScore[cur] + (di !== 0 && dj !== 0 ? Math.SQRT2 : 1)
        if (cost < gScore[n]) {
          gScore[n] = cost
          parent[n] = cur
          open.push(cost + octile(ni, nj), n)
        }
      }
    }
  }
  if (!found) return []

  const cells: Point2[] = []
  for (let c = goalIdx; c !== -1; c = parent[c]) {
    const ci = c % cols
    cells.push({ x: bounds.minX + ci * CELL, z: bounds.minZ + ((c - ci) / cols) * CELL })
  }
  cells.reverse() // start cell first
  cells[cells.length - 1] = goal // end exactly on the target, not on the grid cell centre

  // String-pulling: from each anchor jump to the farthest waypoint reachable in a straight line (AABB-filtered).
  const out: Point2[] = [...lead]
  let anchor = start
  let k = 0
  while (k < cells.length - 1) {
    let far = k + 1
    for (let m = cells.length - 1; m > k + 1; m--) {
      if (lineClear(anchor, cells[m], rects, bounds)) {
        far = m
        break
      }
    }
    out.push(cells[far])
    anchor = cells[far]
    k = far
  }
  return out
}

const BOB_PERIOD = 0.5 // metres walked per hop
const BOB_HEIGHT = 0.06

/** A little hop while walking: how high to lift the character and how much to squash it (1 = not at all). */
export function walkBob(walkedMetres: number): { lift: number; squash: number } {
  const s = Math.abs(Math.sin((Math.PI * walkedMetres) / BOB_PERIOD))
  return { lift: BOB_HEIGHT * s, squash: 1 - 0.04 * s }
}

const STEP_METRES = 0.5 // one step (the body rises and falls once)
const LIFT = 0.09
const ROLL = 0.09 // radians (about 5 degrees): the body rocks from foot to foot
const ROLL_FRAMED = 0.035 // characters with walking pictures already show the steps
const LEAN = 0.04 // radians: leaning into the way they walk

export interface WalkPose {
  lift: number
  squash: number
  /** Lean to the side, radians, about the feet. */
  roll: number
  /** Scale of the shadow under the feet (it shrinks while the body is up). */
  shadow: number
}

/**
 * The walking motion of a character that has walked `walkedMetres`: a hop on every step, a rock from side to side
 * from step to step, a squash on landing and a shadow that follows the feet. `amp` (0..1) is how much of it to show,
 * so it eases in and out (see `settle`); at 0 the character stands perfectly still. `facing` (1 right, -1 left) adds a
 * small lean the way they are heading.
 */
export function walkPose(walkedMetres: number, amp: number, framed: boolean, facing: 1 | -1 | 0 = 0): WalkPose {
  const hop = Math.abs(Math.sin((Math.PI * walkedMetres) / STEP_METRES))
  const rock = Math.sin((2 * Math.PI * walkedMetres) / (2 * STEP_METRES))
  return {
    lift: LIFT * hop * amp + 0,
    squash: 1 - 0.06 * hop * amp,
    roll: ((framed ? ROLL_FRAMED : ROLL) * rock - facing * LEAN) * amp + 0,
    shadow: 1 - 0.15 * hop * amp,
  }
}

/** The strength of the walking motion moves towards 1 while walking and 0 while standing (time constant 120 ms). */
export function settle(amp: number, moving: boolean, dtMs: number): number {
  if (!(dtMs > 0)) return amp
  const k = 1 - Math.exp(-dtMs / 120)
  return amp + ((moving ? 1 : 0) - amp) * k
}

/** Which way the picture faces after moving `dx` sideways (1 = right, −1 = left); tiny moves keep the old facing. */
export function facingAfter(current: 1 | -1, dx: number): 1 | -1 {
  if (Math.abs(dx) < 0.02) return current
  return dx > 0 ? 1 : -1
}
