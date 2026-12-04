import { describe, expect, it } from 'vitest'
import { CAM_DIR, CAM_LIMITS, INITIAL_TARGET, START, clampDist, followStep, keyPanDelta, labelScale } from '../../src/scenes/shop3d/hall'

const len = (p: { x: number; z: number }) => Math.hypot(p.x, p.z)
const dot = (a: { x: number; z: number }, b: { x: number; z: number }) => (a.x * b.x + a.z * b.z) / (len(a) * len(b))
const n = Math.hypot(CAM_DIR.x, CAM_DIR.z)
const LOOK = { x: -CAM_DIR.x / n, z: -CAM_DIR.z / n } // the way the camera looks, along the ground
const RIGHT = { x: -LOOK.z, z: LOOK.x }

describe('camera limits', () => {
  it('cannot zoom out until the hall is a few dots, but can still see the whole plaza', () => {
    expect(CAM_LIMITS.maxDist).toBe(24)
    expect(CAM_LIMITS.minDist).toBe(6)
    expect(clampDist(100)).toBe(24)
    expect(clampDist(1)).toBe(6)
    expect(CAM_LIMITS.initialDist).toBeLessThan(CAM_LIMITS.maxDist / 2)
  })
  it('starts on the keeper', () => {
    expect(INITIAL_TARGET).toEqual(START)
  })
})

describe('followStep', () => {
  it('eases the camera towards the keeper and arrives', () => {
    const one = followStep({ x: 0, z: 0 }, { x: 10, z: 0 }, 16)
    expect(one.x).toBeGreaterThan(0)
    expect(one.x).toBeLessThan(10)
    let p = { x: 0, z: 0 }
    for (let t = 0; t < 2000; t += 16) p = followStep(p, { x: 10, z: 4 }, 16)
    expect(Math.hypot(p.x - 10, p.z - 4)).toBeLessThan(0.05)
  })
  it('does not move without time passing or when already there', () => {
    expect(followStep({ x: 1, z: 2 }, { x: 9, z: 9 }, 0)).toEqual({ x: 1, z: 2 })
    expect(followStep({ x: 3, z: 3 }, { x: 3, z: 3 }, 16)).toEqual({ x: 3, z: 3 })
  })
})

describe('keyPanDelta', () => {
  it('moves forward along the camera view for up, and right for right, 0.9 of the distance per second', () => {
    const up = keyPanDelta({ x: 0, y: -1 }, 10, 1000)
    expect(len(up)).toBeCloseTo(9, 6)
    expect(dot(up, LOOK)).toBeGreaterThan(0.99)
    const right = keyPanDelta({ x: 1, y: 0 }, 10, 1000)
    expect(len(right)).toBeCloseTo(9, 6)
    expect(dot(right, RIGHT)).toBeGreaterThan(0.99)
  })
  it('is no faster along a diagonal, and still when no key is held', () => {
    expect(len(keyPanDelta({ x: 1, y: -1 }, 10, 1000))).toBeCloseTo(9, 6)
    expect(keyPanDelta({ x: 0, y: 0 }, 10, 1000)).toEqual({ x: 0, z: 0 })
  })
})

describe('labelScale', () => {
  it('keeps the name tags readable when zoomed out, without growing when zoomed in', () => {
    expect(labelScale(11.5)).toBe(1)
    expect(labelScale(6)).toBe(1)
    expect(labelScale(24)).toBe(1.6)
    expect(labelScale(18)).toBeGreaterThan(1)
    expect(labelScale(18)).toBeLessThan(1.6)
  })
})
