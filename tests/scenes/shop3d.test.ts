import { describe, it, expect } from 'vitest'
import { cameraDistance, clampTo, moveToward, type Rect } from '../../src/scenes/shop3d/layout'

const AREA: Rect = { minX: -2, maxX: 3, minZ: -1, maxZ: 4 }

describe('clampTo', () => {
  it('leaves a point inside the area alone', () => {
    expect(clampTo(AREA, { x: 0.5, z: 0.2 })).toEqual({ x: 0.5, z: 0.2 })
  })
  it('pulls points outside each edge back to the boundary', () => {
    expect(clampTo(AREA, { x: -9, z: 0 }).x).toBe(AREA.minX)
    expect(clampTo(AREA, { x: 9, z: 0 }).x).toBe(AREA.maxX)
    expect(clampTo(AREA, { x: 0, z: -9 }).z).toBe(AREA.minZ)
    expect(clampTo(AREA, { x: 0, z: 9 }).z).toBe(AREA.maxZ)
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
