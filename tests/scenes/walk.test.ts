import { describe, it, expect } from 'vitest'
import type { Rect } from '../../src/scenes/shop3d/layout'
import { KEEPER_RADIUS, facingAfter, findPath, isFree, nearestFree, unreachable, walkBob } from '../../src/scenes/shop3d/walk'

const BOUNDS: Rect = { minX: -2.45, maxX: 2.45, minZ: -1.9, maxZ: 1.95 }
const BOX: Rect = { minX: -0.3, maxX: 0.3, minZ: -0.3, maxZ: 0.3 }

/** Every point along the path, sampled finely, must be somewhere the keeper can stand. */
function pathIsClear(from: { x: number; z: number }, path: { x: number; z: number }[], rects: Rect[]): boolean {
  let prev = from
  for (const p of path) {
    const n = Math.ceil(Math.hypot(p.x - prev.x, p.z - prev.z) / 0.02)
    for (let i = 1; i <= n; i++) {
      const q = { x: prev.x + ((p.x - prev.x) * i) / n, z: prev.z + ((p.z - prev.z) * i) / n }
      if (!isFree(q, rects, BOUNDS, KEEPER_RADIUS - 0.02)) return false // a hair of slack for the grid
    }
    prev = p
  }
  return true
}

describe('isFree', () => {
  it('is false inside an obstacle and within the keeper radius of its edge', () => {
    expect(isFree({ x: 0, z: 0 }, [BOX], BOUNDS)).toBe(false)
    expect(isFree({ x: 0.3 + KEEPER_RADIUS - 0.01, z: 0 }, [BOX], BOUNDS)).toBe(false)
  })
  it('is true away from every obstacle', () => {
    expect(isFree({ x: 1, z: 1 }, [BOX], BOUNDS)).toBe(true)
  })
  it('is false outside the floor', () => {
    expect(isFree({ x: BOUNDS.maxX + 1, z: 0 }, [], BOUNDS)).toBe(false)
  })
})

describe('nearestFree', () => {
  it('returns a free point unchanged', () => {
    expect(nearestFree({ x: 1, z: 1 }, [BOX], BOUNDS)).toEqual({ x: 1, z: 1 })
  })
  it('moves a point inside an obstacle to the closest free spot', () => {
    const p = nearestFree({ x: 0, z: 0 }, [BOX], BOUNDS)
    expect(isFree(p, [BOX], BOUNDS)).toBe(true)
    expect(Math.hypot(p.x, p.z)).toBeLessThanOrEqual(0.3 + KEEPER_RADIUS + 0.1)
  })
  it('does not throw when nothing is free', () => {
    const everything: Rect = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 }
    const p = nearestFree({ x: 0, z: 0 }, [everything], BOUNDS)
    expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true)
  })
})

describe('findPath', () => {
  it('goes straight when nothing is in the way', () => {
    expect(findPath({ x: -1, z: 1 }, { x: 1, z: 1 }, [], BOUNDS)).toEqual([{ x: 1, z: 1 }])
  })
  it('goes around an obstacle that blocks the straight line', () => {
    const from = { x: -1.5, z: 0 }
    const to = { x: 1.5, z: 0 }
    const path = findPath(from, to, [BOX], BOUNDS)
    expect(path.length).toBeGreaterThan(1)
    expect(path[path.length - 1]).toEqual(to)
    expect(pathIsClear(from, path, [BOX])).toBe(true)
  })
  it('ends on the nearest free spot when the target is inside furniture', () => {
    const path = findPath({ x: -1.5, z: 1 }, { x: 0, z: 0 }, [BOX], BOUNDS)
    const last = path[path.length - 1]
    expect(isFree(last, [BOX], BOUNDS)).toBe(true)
  })
  it('can start from inside furniture', () => {
    const path = findPath({ x: 0, z: 0 }, { x: 1.5, z: 1 }, [BOX], BOUNDS)
    expect(path.length).toBeGreaterThan(0)
    expect(path[path.length - 1]).toEqual({ x: 1.5, z: 1 })
  })
  it('gives no path (and no error) when the target is walled in', () => {
    const wall: Rect[] = [
      { minX: 0.8, maxX: 1.0, minZ: -0.5, maxZ: 0.5 },
      { minX: 1.8, maxX: 2.0, minZ: -0.5, maxZ: 0.5 },
      { minX: 0.8, maxX: 2.0, minZ: -0.5, maxZ: -0.3 },
      { minX: 0.8, maxX: 2.0, minZ: 0.3, maxZ: 0.5 },
    ]
    expect(() => findPath({ x: -1.5, z: 1 }, { x: 1.4, z: 0 }, wall, BOUNDS)).not.toThrow()
    const path = findPath({ x: -1.5, z: 1 }, { x: 1.4, z: 0 }, wall, BOUNDS)
    if (path.length > 0) expect(pathIsClear({ x: -1.5, z: 1 }, path, wall)).toBe(true)
  })
})

describe('unreachable', () => {
  const pen: Rect[] = [
    { minX: 0.8, maxX: 1.0, minZ: -0.5, maxZ: 0.5 },
    { minX: 1.8, maxX: 2.0, minZ: -0.5, maxZ: 0.5 },
    { minX: 0.8, maxX: 2.0, minZ: -0.5, maxZ: -0.3 },
    { minX: 0.8, maxX: 2.0, minZ: 0.3, maxZ: 0.5 },
  ]
  const from = { x: -1.5, z: 1 }
  it('lists nothing when every target can be walked to', () => {
    expect(unreachable(from, [{ x: 1.4, z: 1.5 }, { x: -2, z: -1 }], [BOX], BOUNDS)).toEqual([])
  })
  it('lists the targets that are walled in, and only those', () => {
    const inside = { x: 1.4, z: 0 }
    const outside = { x: 1.4, z: 1.5 }
    expect(unreachable(from, [inside, outside], pen, BOUNDS)).toEqual([inside])
  })
  it('lists everything when the start itself is walled in', () => {
    const t = { x: -2, z: -1 }
    expect(unreachable({ x: 1.4, z: 0 }, [t], pen, BOUNDS)).toEqual([t])
  })
})

describe('walkBob', () => {
  it('stands still at zero distance', () => {
    expect(walkBob(0)).toEqual({ lift: 0, squash: 1 })
  })
  it('hops up and back down as the keeper walks, staying within bounds', () => {
    expect(walkBob(0.25).lift).toBeGreaterThan(0.05)
    expect(walkBob(0.5).lift).toBeCloseTo(0, 6)
    for (let w = 0; w < 3; w += 0.07) {
      const b = walkBob(w)
      expect(b.lift).toBeGreaterThanOrEqual(0)
      expect(b.lift).toBeLessThanOrEqual(0.06 + 1e-9)
      expect(b.squash).toBeGreaterThanOrEqual(0.96 - 1e-9)
      expect(b.squash).toBeLessThanOrEqual(1)
    }
  })
})

describe('facingAfter', () => {
  it('turns with the direction of travel', () => {
    expect(facingAfter(-1, 0.5)).toBe(1)
    expect(facingAfter(1, -0.5)).toBe(-1)
  })
  it('keeps the current facing for tiny sideways movement', () => {
    expect(facingAfter(1, 0.005)).toBe(1)
    expect(facingAfter(-1, -0.01)).toBe(-1)
    expect(facingAfter(1, 0)).toBe(1)
  })
})
