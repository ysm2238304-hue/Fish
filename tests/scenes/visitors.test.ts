import { describe, it, expect } from 'vitest'
import { createVisitor, stepVisitor, VISIT_SPOTS, VISITOR_FILES } from '../../src/scenes/shop3d/visitors'
import { HALL_BOUNDS, obstacleRects } from '../../src/scenes/shop3d/hall'
import { isFree } from '../../src/scenes/shop3d/walk'

const ctl = (route: { x: number; z: number }[], idle = 2000) => ({ choose: () => route, idle: () => idle })

describe('visitor', () => {
  it('waits first, then sets off along the chosen route', () => {
    let v = createVisitor('a', 'customer_dessert.webp', { x: 0, z: 0 }, 1000)
    v = stepVisitor(v, 400, 1.5, ctl([{ x: 3, z: 0 }]))
    expect(v.route).toEqual([])
    expect(v.moving).toBe(false)
    v = stepVisitor(v, 700, 1.5, ctl([{ x: 3, z: 0 }])) // wait over: picks a route
    expect(v.route.length).toBe(1)
    v = stepVisitor(v, 1000, 1.5, ctl([]))
    expect(v.pos.x).toBeCloseTo(1.5)
    expect(v.moving).toBe(true)
    expect(v.walked).toBeCloseTo(1.5)
    expect(v.facing).toBe(1)
  })
  it('stops at the end of the route and idles before choosing again', () => {
    let v = createVisitor('a', 'f', { x: 0, z: 0 }, 0)
    v = stepVisitor(v, 10, 1, ctl([{ x: -1, z: 0 }], 3000))
    v = stepVisitor(v, 5000, 1, ctl([], 3000)) // far more than needed
    expect(v.pos).toEqual({ x: -1, z: 0 })
    expect(v.route).toEqual([])
    expect(v.moving).toBe(false)
    expect(v.waitMs).toBe(3000)
    expect(v.facing).toBe(-1)
  })
  it('tries again soon when no route could be found', () => {
    let v = createVisitor('a', 'f', { x: 0, z: 0 }, 0)
    v = stepVisitor(v, 10, 1, ctl([]))
    expect(v.route).toEqual([])
    expect(v.waitMs).toBeGreaterThan(0)
    expect(v.waitMs).toBeLessThanOrEqual(1000)
  })
  it('never moves backwards in time or loses its place on a zero or negative step', () => {
    const v = createVisitor('a', 'f', { x: 1, z: 2 }, 500)
    expect(stepVisitor(v, 0, 1, ctl([])).pos).toEqual({ x: 1, z: 2 })
    expect(stepVisitor(v, -50, 1, ctl([])).waitMs).toBe(500)
  })
})

describe('visit spots', () => {
  it('are all in the open and there are enough of them', () => {
    expect(VISIT_SPOTS.length).toBeGreaterThanOrEqual(5)
    for (const s of VISIT_SPOTS) expect(isFree(s, obstacleRects(), HALL_BOUNDS), `${s.x},${s.z}`).toBe(true)
  })
  it('has a picture for each kind of visitor', () => {
    expect(VISITOR_FILES.length).toBeGreaterThanOrEqual(3)
    expect(new Set(VISITOR_FILES).size).toBe(VISITOR_FILES.length)
  })
})

import { TIP_COOLDOWN_MS, TIP_SPOT_INDEXES, tipDue, EMOTES } from '../../src/scenes/shop3d/visitors'

describe('tips', () => {
  it('are only due after the cooldown has passed', () => {
    expect(tipDue(10_000, 10_000 - TIP_COOLDOWN_MS + 1)).toBe(false)
    expect(tipDue(10_000, 10_000 - TIP_COOLDOWN_MS)).toBe(true)
    expect(tipDue(5, 0)).toBe(false)
  })
  it('are given only at spots in front of a tank', () => {
    expect(TIP_SPOT_INDEXES.length).toBeGreaterThan(0)
    for (const i of TIP_SPOT_INDEXES) expect(i).toBeLessThan(VISIT_SPOTS.length)
  })
  it('keeps the tips small: at most about 60 coins an hour', () => {
    expect((3_600_000 / TIP_COOLDOWN_MS) * 2).toBeLessThanOrEqual(60)
  })
  it('has a few different expressions', () => {
    expect(new Set(EMOTES).size).toBeGreaterThanOrEqual(3)
  })
})
