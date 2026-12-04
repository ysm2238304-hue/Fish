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

import { distributeFish } from '../../src/scenes/shop3d/tankWater'

describe('distributeFish', () => {
  const fish = (n: number) => Array.from({ length: n }, (_, i) => `fish_${i}.webp`)
  const count = (m: Map<string, string[]>, id: string) => m.get(id)?.length ?? 0

  it('gives each slot at most its capacity', () => {
    for (let n = 0; n <= 12; n++) {
      const out = distributeFish(fish(n), [{ id: 'room', capacity: 6 }, { id: 'mini', capacity: 1 }, { id: 'col', capacity: 2 }])
      expect(count(out, 'room')).toBeLessThanOrEqual(6)
      expect(count(out, 'mini')).toBeLessThanOrEqual(1)
      expect(count(out, 'col')).toBeLessThanOrEqual(2)
    }
  })
  it('distributes in proportion to capacity and gives the same answer every time', () => {
    const slots = [{ id: 'room', capacity: 6 }, { id: 'tank', capacity: 6 }]
    const a = distributeFish(fish(6), slots)
    expect(count(a, 'room')).toBe(3)
    expect(count(a, 'tank')).toBe(3)
    expect(distributeFish(fish(6), slots)).toEqual(a)
    const big = distributeFish(fish(9), [{ id: 'room', capacity: 6 }, { id: 'tank', capacity: 3 }])
    expect([count(big, 'room'), count(big, 'tank')]).toEqual([6, 3])
  })
  it('returns every fish when the total capacity is enough, and no fish twice', () => {
    for (let n = 0; n <= 9; n++) {
      const out = distributeFish(fish(n), [{ id: 'a', capacity: 6 }, { id: 'b', capacity: 1 }, { id: 'c', capacity: 2 }])
      const all = [...out.values()].flat()
      expect(all.slice().sort()).toEqual(fish(n).sort())
    }
  })
  it('keeps what fits when there is too little room, and keeps the fish in order', () => {
    const out = distributeFish(fish(5), [{ id: 'a', capacity: 2 }, { id: 'b', capacity: 1 }])
    expect([...out.values()].flat()).toEqual(['fish_0.webp', 'fish_1.webp', 'fish_2.webp'])
  })
  it('lists every slot, even an empty one, and returns an empty map with no slots', () => {
    expect([...distributeFish(fish(0), [{ id: 'a', capacity: 2 }]).keys()]).toEqual(['a'])
    expect(distributeFish(fish(3), []).size).toBe(0)
  })
  it('ignores a slot with no capacity', () => {
    const out = distributeFish(fish(2), [{ id: 'a', capacity: 0 }, { id: 'b', capacity: 2 }])
    expect(count(out, 'a')).toBe(0)
    expect(count(out, 'b')).toBe(2)
  })
})
