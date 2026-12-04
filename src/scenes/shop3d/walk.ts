import { FLOOR, clampToFloor, type Point2, type Rect } from './layout'

/** How close to furniture the keeper's feet may come. */
export const KEEPER_RADIUS = 0.15

const CELL = 0.1

/** Can the keeper stand here: on the floor and clear of every obstacle (grown by `margin`)? */
export function isFree(p: Point2, rects: readonly Rect[], margin: number = KEEPER_RADIUS): boolean {
  if (p.x < FLOOR.minX || p.x > FLOOR.maxX || p.z < FLOOR.minZ || p.z > FLOOR.maxZ) return false
  return !rects.some((r) => p.x > r.minX - margin && p.x < r.maxX + margin && p.z > r.minZ - margin && p.z < r.maxZ + margin)
}

/** The free spot closest to `p` (p itself when it is free). Never throws: with nothing free it falls back to the floor edge. */
export function nearestFree(p: Point2, rects: readonly Rect[]): Point2 {
  if (isFree(p, rects)) return p
  const steps = 48
  for (let r = 0.05; r <= 6; r += 0.05) {
    let best: Point2 | null = null
    let bestD = Infinity
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }
      if (!isFree(q, rects)) continue
      const d = Math.hypot(q.x - p.x, q.z - p.z)
      if (d < bestD) {
        best = q
        bestD = d
      }
    }
    if (best) return best
  }
  return clampToFloor(p)
}

const COLS = Math.floor((FLOOR.maxX - FLOOR.minX) / CELL) + 1
const ROWS = Math.floor((FLOOR.maxZ - FLOOR.minZ) / CELL) + 1
const gridCache = new WeakMap<readonly Rect[], Uint8Array>()

function blockedGrid(rects: readonly Rect[]): Uint8Array {
  const known = gridCache.get(rects)
  if (known) return known
  const g = new Uint8Array(COLS * ROWS)
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      if (!isFree({ x: FLOOR.minX + i * CELL, z: FLOOR.minZ + j * CELL }, rects)) g[j * COLS + i] = 1
    }
  }
  gridCache.set(rects, g)
  return g
}

function cellOf(p: Point2): { i: number; j: number } {
  return {
    i: Math.min(COLS - 1, Math.max(0, Math.round((p.x - FLOOR.minX) / CELL))),
    j: Math.min(ROWS - 1, Math.max(0, Math.round((p.z - FLOOR.minZ) / CELL))),
  }
}

function lineClear(a: Point2, b: Point2, rects: readonly Rect[]): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.03))
  for (let k = 1; k <= n; k++) {
    if (!isFree({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }, rects)) return false
  }
  return true
}

/**
 * Waypoints (not including `from`) that walk around the furniture to `to`.
 * A target inside furniture ends at the nearest free spot instead; an unreachable target gives [].
 */
export function findPath(from: Point2, to: Point2, rects: readonly Rect[]): Point2[] {
  const goal = nearestFree(clampToFloor(to), rects)
  const start = isFree(from, rects) ? from : nearestFree(clampToFloor(from), rects)
  const lead: Point2[] = start === from ? [] : [start] // a short hop out of furniture before the real path
  if (lineClear(start, goal, rects)) return [...lead, goal]

  const blocked = blockedGrid(rects)
  const s = cellOf(start)
  const g = cellOf(goal)
  const idx = (i: number, j: number) => j * COLS + i
  const open: number[] = [idx(s.i, s.j)]
  const gScore = new Map<number, number>([[idx(s.i, s.j), 0]])
  const parent = new Map<number, number>()
  const closed = new Set<number>()
  const octile = (i: number, j: number) => {
    const dx = Math.abs(i - g.i)
    const dz = Math.abs(j - g.j)
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz)
  }
  let found = false
  while (open.length > 0) {
    let bi = 0
    for (let k = 1; k < open.length; k++) {
      const a = open[k]
      const b = open[bi]
      if (gScore.get(a)! + octile(a % COLS, Math.floor(a / COLS)) < gScore.get(b)! + octile(b % COLS, Math.floor(b / COLS))) bi = k
    }
    const cur = open.splice(bi, 1)[0]
    if (closed.has(cur)) continue
    closed.add(cur)
    const ci = cur % COLS
    const cj = Math.floor(cur / COLS)
    if (ci === g.i && cj === g.j) {
      found = true
      break
    }
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (di === 0 && dj === 0) continue
        const ni = ci + di
        const nj = cj + dj
        if (ni < 0 || nj < 0 || ni >= COLS || nj >= ROWS) continue
        if (blocked[idx(ni, nj)] && !(ni === g.i && nj === g.j)) continue
        if (di !== 0 && dj !== 0 && (blocked[idx(ci + di, cj)] || blocked[idx(ci, cj + dj)])) continue // no cutting corners
        const n = idx(ni, nj)
        const cost = gScore.get(cur)! + (di !== 0 && dj !== 0 ? Math.SQRT2 : 1)
        if (cost < (gScore.get(n) ?? Infinity)) {
          gScore.set(n, cost)
          parent.set(n, cur)
          open.push(n)
        }
      }
    }
  }
  if (!found) return []

  const cells: Point2[] = []
  for (let c: number | undefined = idx(g.i, g.j); c !== undefined; c = parent.get(c)) {
    cells.push({ x: FLOOR.minX + (c % COLS) * CELL, z: FLOOR.minZ + Math.floor(c / COLS) * CELL })
  }
  cells.reverse() // start cell first
  cells[cells.length - 1] = goal // end exactly on the target, not on the grid cell centre

  // String-pulling: from each anchor jump to the farthest waypoint that can be reached in a straight line.
  const out: Point2[] = [...lead]
  let anchor = start
  let k = 0
  while (k < cells.length - 1) {
    let far = k + 1
    for (let m = cells.length - 1; m > k + 1; m--) {
      if (lineClear(anchor, cells[m], rects)) {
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

/** Which way the picture faces after moving `dx` sideways (1 = right, −1 = left); tiny moves keep the old facing. */
export function facingAfter(current: 1 | -1, dx: number): 1 | -1 {
  if (Math.abs(dx) < 0.02) return current
  return dx > 0 ? 1 : -1
}
