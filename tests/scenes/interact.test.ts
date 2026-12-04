import { describe, it, expect } from 'vitest'
import { decorSize, hitDecor, hitFish, scrapeAmount } from '../../src/scenes/tank2d/interact'
import { cropToAspect } from '../../src/scenes/tank2d/layout'

describe('hitFish', () => {
  const fish = [
    { id: 'a', x: 100, y: 100, size: 80 },
    { id: 'b', x: 120, y: 100, size: 80 },
  ]

  it('finds the fish under the finger', () => {
    expect(hitFish([fish[0]], 100, 100)).toBe('a')
    expect(hitFish([fish[0]], 139, 100)).toBe('a')
  })

  it('misses outside the circle of half the size', () => {
    expect(hitFish([fish[0]], 141, 100)).toBeNull()
    expect(hitFish([fish[0]], 100 + 29, 100 + 29)).toBeNull() // inside the square, outside the circle
  })

  it('prefers the fish drawn last when two overlap', () => {
    expect(hitFish(fish, 110, 100)).toBe('b')
  })

  it('returns null for an empty tank', () => {
    expect(hitFish([], 5, 5)).toBeNull()
  })
})

describe('scrapeAmount', () => {
  it('cleans a full tank after 3000 pixels of scrubbing', () => {
    expect(scrapeAmount(3000)).toBeCloseTo(100, 6)
    expect(scrapeAmount(0)).toBe(0)
    expect(scrapeAmount(-5)).toBe(0)
  })
})

describe('cropToAspect', () => {
  it('trims a wide picture to a narrower shape, centred', () => {
    expect(cropToAspect(1000, 500, 1)).toEqual({ sx: 250, sy: 0, sw: 500, sh: 500 })
  })

  it('trims a tall picture to a wider shape, centred', () => {
    expect(cropToAspect(500, 1000, 1)).toEqual({ sx: 0, sy: 250, sw: 500, sh: 500 })
  })

  it('keeps everything when the shape already matches', () => {
    expect(cropToAspect(800, 400, 2)).toEqual({ sx: 0, sy: 0, sw: 800, sh: 400 })
  })
})

describe('hitDecor', () => {
  const items = [
    { uid: 'a', x: 100, y: 200, size: 60 },
    { uid: 'b', x: 120, y: 200, size: 60 },
  ]

  it('hits inside the square that stands on the bottom point', () => {
    expect(hitDecor([items[0]], 100, 200)).toBe('a')
    expect(hitDecor([items[0]], 100, 141)).toBe('a')
    expect(hitDecor([items[0]], 70, 170)).toBe('a')
  })

  it('misses outside it, including below the bottom edge', () => {
    expect(hitDecor([items[0]], 100, 139)).toBeNull()
    expect(hitDecor([items[0]], 100, 201)).toBeNull()
    expect(hitDecor([items[0]], 131, 170)).toBeNull()
  })

  it('prefers the decoration placed last', () => {
    expect(hitDecor(items, 110, 190)).toBe('b')
    expect(hitDecor([], 1, 1)).toBeNull()
  })
})

describe('decorSize', () => {
  it('is a quarter of the shorter side, a little less', () => {
    expect(decorSize(600, 1000)).toBeCloseTo(144, 6)
    expect(decorSize(1280, 720)).toBeCloseTo(172.8, 6)
  })
})
