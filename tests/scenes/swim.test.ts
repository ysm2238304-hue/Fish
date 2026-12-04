import { describe, expect, it } from 'vitest'
import { bendOffset, initWander, sliceOffsets, stepTurn, stepWander, tailPhaseStep, type WanderBox } from '../../src/scenes/swim'

/** A small deterministic random sequence. */
function rng(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const BOX: WanderBox = { min: { x: 0, y: 0, z: 0 }, max: { x: 3, y: 1.2, z: 1 } }

describe('tail', () => {
  it('beats faster the faster the fish swims, and keeps its phase continuous', () => {
    const slow = tailPhaseStep(0, 0, 1000)
    const fast = tailPhaseStep(0, 1, 1000)
    expect(fast).toBeGreaterThan(slow)
    expect(slow).toBeGreaterThan(0)
    expect(tailPhaseStep(1.2, 0.5, 0)).toBe(1.2)
    expect(Math.abs(tailPhaseStep(1, 1, 16) - 1)).toBeLessThan(0.3) // no jump from one frame to the next
  })
  it('bends the tail and not the head', () => {
    for (const phase of [0, 1, 2, 3, 4, 5]) expect(bendOffset(0, phase, 0.1)).toBe(0)
    let headMax = 0
    let tailMax = 0
    for (let i = 0; i < 100; i++) {
      headMax = Math.max(headMax, Math.abs(bendOffset(0.1, i * 0.1, 0.1)))
      tailMax = Math.max(tailMax, Math.abs(bendOffset(1, i * 0.1, 0.1)))
    }
    expect(tailMax).toBeGreaterThan(headMax * 10)
    expect(tailMax).toBeLessThanOrEqual(0.1 + 1e-9)
  })
  it('sliceOffsets: one per slice, the head (right) end nearly still and the tail (left) end moving most', () => {
    const o = sliceOffsets(12, 1.1, 0.1)
    expect(o).toHaveLength(12)
    expect(Math.abs(o[11])).toBeLessThan(Math.abs(o[0]) + 1e-9)
    expect(Math.max(...o.map(Math.abs))).toBeLessThanOrEqual(0.1 + 1e-9)
    expect(sliceOffsets(12, 1.1, 0)).toEqual(new Array(12).fill(0))
  })
})

describe('stepTurn', () => {
  it('stays put when already facing the wanted way', () => {
    expect(stepTurn(1, 1, 100)).toBe(1)
    expect(stepTurn(-1, -1, 100)).toBe(-1)
  })
  it('turns over in about 300 ms, passing through zero, and never overshoots', () => {
    let x = 1
    let sawZero = false
    for (let t = 0; t < 300; t += 10) {
      const next = stepTurn(x, -1, 10)
      expect(next).toBeLessThan(x)
      expect(next).toBeGreaterThanOrEqual(-1)
      if (Math.abs(next) < 0.1) sawZero = true
      x = next
    }
    expect(sawZero).toBe(true)
    expect(x).toBeCloseTo(-1, 6)
    expect(stepTurn(0.99, -1, 100000)).toBe(-1)
  })
})

describe('wandering', () => {
  it('starts inside the box', () => {
    for (const seed of [1, 2, 3]) {
      const s = initWander(BOX, 0.2, rng(seed))
      for (const k of ['x', 'y', 'z'] as const) {
        expect(s.pos[k]).toBeGreaterThanOrEqual(BOX.min[k])
        expect(s.pos[k]).toBeLessThanOrEqual(BOX.max[k])
      }
    }
  })
  it('stays inside the box and under its top speed for a long time', () => {
    const r = rng(7)
    let s = initWander(BOX, 0.2, r)
    for (let i = 0; i < 5000; i++) {
      s = stepWander(s, BOX, 0.2, 0.6, 33, r)
      for (const k of ['x', 'y', 'z'] as const) {
        expect(s.pos[k]).toBeGreaterThanOrEqual(BOX.min[k] - 1e-9)
        expect(s.pos[k]).toBeLessThanOrEqual(BOX.max[k] + 1e-9)
      }
      expect(Math.hypot(s.vel.x, s.vel.y, s.vel.z)).toBeLessThanOrEqual(0.6 + 1e-9)
    }
  })
  it('keeps going to new places and uses the whole tank', () => {
    const r = rng(11)
    let s = initWander(BOX, 0.2, r)
    const seen = { minX: Infinity, maxX: -Infinity }
    let targets = 0
    let last = s.target
    for (let i = 0; i < 6000; i++) {
      s = stepWander(s, BOX, 0.2, 0.6, 33, r)
      seen.minX = Math.min(seen.minX, s.pos.x)
      seen.maxX = Math.max(seen.maxX, s.pos.x)
      if (s.target !== last) {
        targets++
        last = s.target
      }
    }
    expect(targets).toBeGreaterThan(8)
    expect(seen.maxX - seen.minX).toBeGreaterThan(1.8)
  })
  it('is repeatable for the same random sequence, and does not move for no time', () => {
    const run = () => {
      const r = rng(5)
      let s = initWander(BOX, 0.2, r)
      for (let i = 0; i < 300; i++) s = stepWander(s, BOX, 0.2, 0.6, 33, r)
      return s
    }
    expect(run()).toEqual(run())
    const s0 = initWander(BOX, 0.2, rng(3))
    expect(stepWander(s0, BOX, 0.2, 0.6, 0, rng(4)).pos).toEqual(s0.pos)
  })
  it('works in a box smaller than the fish (it just hovers in the middle)', () => {
    const tiny: WanderBox = { min: { x: 0, y: 0, z: 0 }, max: { x: 0.2, y: 0.2, z: 0.2 } }
    const r = rng(2)
    let s = initWander(tiny, 0.5, r)
    for (let i = 0; i < 200; i++) s = stepWander(s, tiny, 0.5, 0.6, 33, r)
    expect(Number.isFinite(s.pos.x + s.pos.y + s.pos.z)).toBe(true)
    expect(s.pos.x).toBeCloseTo(0.1, 6)
  })
})
