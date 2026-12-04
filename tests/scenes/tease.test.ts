import { describe, it, expect } from 'vitest'
import { swimStep, teaseAt, TEASE_RADIUS_PX, type Swimmer } from '../../src/scenes/tank2d/motion'

const bounds = { w: 400, h: 300 }
const fish = (x: number, y: number, vx: number): Swimmer => ({ x, y, vx })

describe('teaseAt', () => {
  it('turns a nearby fish towards the tap and makes it dash', () => {
    const s = teaseAt(fish(100, 100, -30), 200, 150, TEASE_RADIUS_PX)
    expect(s.vx).toBeGreaterThan(0)
    expect(Math.abs(s.vx)).toBe(30) // same swimming speed, only the direction changes
    expect(s.boost).toBeGreaterThan(0)
    expect(s.ty).toBe(150)
  })
  it('leaves a faraway fish alone (the very same object)', () => {
    const f = fish(10, 10, 30)
    expect(teaseAt(f, 390, 290, 120)).toBe(f)
  })
  it('keeps the direction when the tap is straight above or below', () => {
    expect(teaseAt(fish(100, 100, -30), 100, 150, 120).vx).toBe(-30)
  })
})

describe('a teased fish', () => {
  it('swims faster and drifts towards the tap height, then calms down', () => {
    const calm = swimStep(fish(100, 100, 30), 500, bounds)
    const teased = swimStep({ ...fish(100, 100, 30), boost: 1500, ty: 160 }, 500, bounds)
    expect(teased.x).toBeGreaterThan(calm.x)
    expect(teased.y).toBeGreaterThan(100)
    expect(teased.y).toBeLessThanOrEqual(160)
    expect(teased.boost).toBe(1000)
    let s: Swimmer = { ...fish(100, 100, 30), boost: 300, ty: 160 }
    s = swimStep(s, 400, bounds)
    expect(s.boost ?? 0).toBe(0)
    const after = swimStep(s, 500, bounds)
    expect(after.y).toBe(s.y) // no more drifting once calm
  })
  it('never overshoots the tap height or leaves the tank', () => {
    const s = swimStep({ ...fish(399, 159, 30), boost: 1500, ty: 160 }, 1000, bounds)
    expect(s.y).toBeCloseTo(160)
    expect(s.x).toBeLessThanOrEqual(400)
  })
})
