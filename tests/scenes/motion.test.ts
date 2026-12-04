import { describe, it, expect } from 'vitest'
import { swimStep, initialSwimmer, growthScale } from '../../src/scenes/tank2d/motion'
import { createFish } from '../../src/sim/fish'

const bounds = { w: 100, h: 300 }

describe('swimStep', () => {
  it('moves by vx * dt / 1000', () => {
    expect(swimStep({ x: 10, y: 50, vx: 20 }, 500, bounds)).toEqual({ x: 20, y: 50, vx: 20 })
  })

  it('turns around at the right wall and clamps to it', () => {
    expect(swimStep({ x: 99, y: 50, vx: 30 }, 100, bounds)).toEqual({ x: 100, y: 50, vx: -30 })
  })

  it('turns around at the left wall and clamps to it', () => {
    expect(swimStep({ x: 1, y: 50, vx: -30 }, 100, bounds)).toEqual({ x: 0, y: 50, vx: 30 })
  })

  it('does not get stuck: a fish at a wall already heading away keeps its direction', () => {
    expect(swimStep({ x: 0, y: 50, vx: 30 }, 100, bounds)).toEqual({ x: 3, y: 50, vx: 30 })
    expect(swimStep({ x: 100, y: 50, vx: -30 }, 100, bounds)).toEqual({ x: 97, y: 50, vx: -30 })
  })

  it('clamps y into the tank', () => {
    expect(swimStep({ x: 50, y: -5, vx: 0 }, 100, bounds).y).toBe(0)
    expect(swimStep({ x: 50, y: 500, vx: 0 }, 100, bounds).y).toBe(300)
  })
})

describe('initialSwimmer', () => {
  it('is deterministic per fish id and starts inside the tank', () => {
    const a = initialSwimmer('f1', bounds)
    expect(initialSwimmer('f1', bounds)).toEqual(a)
    expect(initialSwimmer('f2', bounds)).not.toEqual(a)
    for (const id of ['f1', 'f2', 'f3', '魚', '']) {
      const s = initialSwimmer(id, bounds)
      expect(s.x).toBeGreaterThanOrEqual(0)
      expect(s.x).toBeLessThanOrEqual(bounds.w)
      expect(s.y).toBeGreaterThanOrEqual(0)
      expect(s.y).toBeLessThanOrEqual(bounds.h)
      expect(Math.abs(s.vx)).toBeGreaterThan(0)
    }
  })
})

describe('growthScale', () => {
  it('grows continuously from a small egg to full size as an adult', () => {
    const at = (stage: 'egg' | 'fry' | 'juvenile' | 'adult', ms: number) => growthScale({ ...createFish('a', 1, stage), stageElapsedMs: ms })
    expect(at('egg', 0)).toBeLessThan(at('fry', 0))
    expect(at('fry', 0)).toBeLessThan(at('fry', 450_000))
    expect(at('fry', 900_000)).toBeCloseTo(at('juvenile', 0), 5)
    expect(at('juvenile', 1_800_000)).toBeCloseTo(1, 5)
    expect(at('adult', 0)).toBe(1)
  })
})

describe('swimStep with a band to wander in', () => {
  const band = { min: 60, max: 240 }
  const rng = (seed: number) => () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  it('behaves exactly as before when there is no band', () => {
    expect(swimStep({ x: 10, y: 50, vx: 20 }, 500, bounds, undefined)).toEqual({ x: 20, y: 50, vx: 20 })
  })
  it('drifts up and down inside the band and stays in the tank', () => {
    const r = rng(3)
    let s: ReturnType<typeof swimStep> = { x: 50, y: 150, vx: 25 }
    let lo = Infinity
    let hi = -Infinity
    for (let i = 0; i < 6000; i++) {
      s = swimStep(s, 33, bounds, band, r)
      lo = Math.min(lo, s.y)
      hi = Math.max(hi, s.y)
      expect(s.y).toBeGreaterThanOrEqual(band.min - 1e-9)
      expect(s.y).toBeLessThanOrEqual(band.max + 1e-9)
      expect(s.x).toBeGreaterThanOrEqual(0)
      expect(s.x).toBeLessThanOrEqual(bounds.w)
    }
    expect(hi - lo).toBeGreaterThan(60)
  })
  it('never moves faster up and down than a gentle drift', () => {
    const r = rng(9)
    let s: ReturnType<typeof swimStep> = { x: 50, y: 150, vx: 25 }
    for (let i = 0; i < 2000; i++) {
      const next = swimStep(s, 33, bounds, band, r)
      expect(Math.abs(next.y - s.y)).toBeLessThanOrEqual((30 * 33) / 1000 + 1e-9)
      s = next
    }
  })
  it('a teased fish still heads for the tap, wander or not', () => {
    const teased = { x: 50, y: 100, vx: 25, boost: 1500, ty: 200 }
    let s: ReturnType<typeof swimStep> = teased
    for (let i = 0; i < 10; i++) s = swimStep(s, 100, bounds, band, rng(1)) // inside the 1.5 s of dashing
    expect(s.y).toBe(200)
  })
  it('is repeatable for the same random sequence', () => {
    const run = () => {
      const r = rng(5)
      let s: ReturnType<typeof swimStep> = { x: 50, y: 150, vx: 25 }
      for (let i = 0; i < 300; i++) s = swimStep(s, 33, bounds, band, r)
      return s
    }
    expect(run()).toEqual(run())
  })
})
