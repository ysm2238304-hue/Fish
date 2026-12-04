import { describe, it, expect } from 'vitest'
import {
  FLOOR,
  HOTSPOTS,
  cameraDistance,
  clampToFloor,
  hotspotById,
  moveToward,
} from '../../src/scenes/shop3d/layout'
import { ZONES } from '../../src/data/types'

describe('clampToFloor', () => {
  it('leaves a point on the floor alone', () => {
    expect(clampToFloor({ x: 0.5, z: 0.2 })).toEqual({ x: 0.5, z: 0.2 })
  })
  it('pulls points outside each edge back to the boundary', () => {
    expect(clampToFloor({ x: -9, z: 0 }).x).toBe(FLOOR.minX)
    expect(clampToFloor({ x: 9, z: 0 }).x).toBe(FLOOR.maxX)
    expect(clampToFloor({ x: 0, z: -9 }).z).toBe(FLOOR.minZ)
    expect(clampToFloor({ x: 0, z: 9 }).z).toBe(FLOOR.maxZ)
  })
})

describe('moveToward', () => {
  it('takes a partial step along the straight line', () => {
    const r = moveToward({ x: 0, z: 0 }, { x: 2, z: 0 }, 1, 500)
    expect(r.arrived).toBe(false)
    expect(r.pos.x).toBeCloseTo(0.5, 6)
    expect(r.pos.z).toBeCloseTo(0, 6)
  })
  it('stops exactly on the target and never overshoots', () => {
    const r = moveToward({ x: 0, z: 0 }, { x: 0.3, z: 0.4 }, 1, 5000)
    expect(r.arrived).toBe(true)
    expect(r.pos).toEqual({ x: 0.3, z: 0.4 })
  })
  it('stays put and is arrived when already on the target', () => {
    const r = moveToward({ x: 1, z: 1 }, { x: 1, z: 1 }, 1, 100)
    expect(r).toEqual({ pos: { x: 1, z: 1 }, arrived: true })
  })
  it('does not move when no time passed', () => {
    const r = moveToward({ x: 0, z: 0 }, { x: 1, z: 0 }, 1, 0)
    expect(r.pos).toEqual({ x: 0, z: 0 })
    expect(r.arrived).toBe(false)
  })
})

describe('cameraDistance', () => {
  const fov = 40
  it('needs to be farther on a tall (phone) screen than a wide one', () => {
    expect(cameraDistance(0.46, fov, 3)).toBeGreaterThan(cameraDistance(1.78, fov, 3))
  })
  it('keeps the sphere inside both the vertical and the horizontal view', () => {
    for (const aspect of [0.46, 1, 1.78]) {
      const d = cameraDistance(aspect, fov, 3)
      const v = (fov * Math.PI) / 360
      const h = Math.atan(Math.tan(v) * aspect)
      expect(d * Math.sin(Math.min(v, h))).toBeGreaterThanOrEqual(3 - 1e-9)
      expect(d * Math.sin(Math.min(v, h))).toBeLessThanOrEqual(3 + 1e-9)
    }
  })
  it('scales with the radius', () => {
    expect(cameraDistance(1, fov, 6)).toBeCloseTo(cameraDistance(1, fov, 3) * 2, 6)
  })
})

describe('HOTSPOTS', () => {
  it('has one shop counter and one tank per zone, with unique ids', () => {
    expect(HOTSPOTS.filter((h) => h.action.kind === 'shop')).toHaveLength(1)
    const tanks = HOTSPOTS.flatMap((h) => (h.action.kind === 'tank' ? [h.action.zone] : []))
    expect([...tanks].sort()).toEqual([...ZONES].sort())
    expect(new Set(HOTSPOTS.map((h) => h.id)).size).toBe(HOTSPOTS.length)
  })
  it('lets the keeper stand somewhere on the floor for every hotspot', () => {
    for (const h of HOTSPOTS) expect(clampToFloor(h.stand)).toEqual(h.stand)
  })
  it('finds a hotspot by id', () => {
    expect(hotspotById('counter')?.action.kind).toBe('shop')
    expect(hotspotById('nope')).toBeUndefined()
  })
})
