import { describe, it, expect } from 'vitest'
import type { Rect } from '../../src/scenes/shop3d/layout'
import { KEEPER_RADIUS, facingAfter, findPath, isFree, nearestFree, settle, slideMove, unreachable, walkBob, walkPose } from '../../src/scenes/shop3d/walk'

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

describe('walkPose', () => {
  it('is completely still at zero strength', () => {
    expect(walkPose(0.37, 0, false)).toEqual({ lift: 0, squash: 1, roll: 0, shadow: 1 })
  })
  it('stays within bounds over a long walk at full strength', () => {
    for (let w = 0; w < 3; w += 0.07) {
      const p = walkPose(w, 1, false)
      expect(p.lift).toBeGreaterThanOrEqual(0)
      expect(p.lift).toBeLessThanOrEqual(0.09 + 1e-9)
      expect(p.squash).toBeGreaterThanOrEqual(0.94 - 1e-9)
      expect(p.squash).toBeLessThanOrEqual(1)
      expect(p.shadow).toBeGreaterThanOrEqual(0.85 - 1e-9)
      expect(p.shadow).toBeLessThanOrEqual(1)
      expect(Math.abs(p.roll)).toBeLessThanOrEqual(0.09 + 1e-9)
    }
  })
  it('leans one way on one step and the other way on the next, and the shadow shrinks as the feet lift', () => {
    expect(walkPose(0.25, 1, false).roll).toBeGreaterThan(0.08)
    expect(walkPose(0.75, 1, false).roll).toBeLessThan(-0.08)
    expect(walkPose(0.25, 1, false).shadow).toBeLessThan(walkPose(0.5, 1, false).shadow)
  })
  it('sways less for a character with walking pictures, which already show the steps', () => {
    let framed = 0
    let plain = 0
    for (let w = 0; w < 2; w += 0.05) {
      framed = Math.max(framed, Math.abs(walkPose(w, 1, true).roll))
      plain = Math.max(plain, Math.abs(walkPose(w, 1, false).roll))
    }
    expect(framed).toBeGreaterThan(0)
    expect(framed).toBeLessThan(plain)
  })
  it('leans into the way it walks: right when facing right, left when facing left, and not at all at rest', () => {
    expect(walkPose(0, 1, false, 1).roll).toBeCloseTo(-0.04, 9)
    expect(walkPose(0, 1, false, -1).roll).toBeCloseTo(0.04, 9)
    expect(walkPose(0, 1, false, 0).roll).toBeCloseTo(0, 9)
    expect(walkPose(0.3, 0, false, 1)).toEqual({ lift: 0, squash: 1, roll: 0, shadow: 1 })
  })
  it('scales with strength', () => {
    expect(Math.abs(walkPose(0.25, 0.5, false).roll)).toBeCloseTo(Math.abs(walkPose(0.25, 1, false).roll) / 2, 9)
  })
})

describe('settle', () => {
  it('builds up while walking and dies away once stopped', () => {
    const first = settle(0, true, 120)
    expect(first).toBeGreaterThan(0.5)
    expect(first).toBeLessThan(0.75)
    let a = 0
    for (let t = 0; t < 1000; t += 16) a = settle(a, true, 16)
    expect(a).toBeGreaterThan(0.99)
    for (let t = 0; t < 1000; t += 16) a = settle(a, false, 16)
    expect(a).toBeLessThan(0.01)
  })
  it('does nothing without time passing', () => {
    expect(settle(0.4, true, 0)).toBe(0.4)
    expect(settle(0.4, false, 0)).toBe(0.4)
  })
})

describe('slideMove', () => {
  it('walks straight when the way is clear', () => {
    expect(slideMove({ x: -2, z: 1 }, { x: 0.1, z: 0.05 }, [BOX], BOUNDS)).toEqual({ x: -1.9, z: 1.05 })
  })
  it('slides along a piece of furniture instead of stopping dead', () => {
    const from = { x: -0.2, z: -0.6 } // just in front of the box (z grown by the keeper radius)
    const out = slideMove(from, { x: 0.2, z: 0.2 }, [BOX], BOUNDS)
    expect(out.x).toBeCloseTo(0, 9) // the x part still happens
    expect(out.z).toBe(from.z) // the z part would walk into the box
  })
  it('does not leave the hall or enter furniture, whatever the step', () => {
    let p = { x: 0, z: -1.2 }
    for (let i = 0; i < 400; i++) {
      p = slideMove(p, { x: Math.sin(i * 0.37) * 0.08, z: Math.cos(i * 0.21) * 0.08 }, [BOX], BOUNDS)
      expect(isFree(p, [BOX], BOUNDS)).toBe(true)
    }
  })
  it('stays put when boxed in on both axes', () => {
    const a: Rect = { minX: -0.3, maxX: 0.3, minZ: 0.2, maxZ: 0.6 }
    const out = slideMove({ x: 0.5, z: 0 }, { x: -0.1, z: 0.1 }, [a], BOUNDS)
    expect(isFree(out, [a], BOUNDS)).toBe(true)
  })
})
