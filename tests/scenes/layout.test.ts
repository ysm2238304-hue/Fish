import { describe, it, expect } from 'vitest'
import { backgroundFile, coverRect, ZONE_LABELS } from '../../src/scenes/tank2d/layout'

describe('backgroundFile', () => {
  it('picks the landscape picture for a wide tank and the portrait one for a tall tank', () => {
    expect(backgroundFile('coral', 1000, 600)).toBe('bg_coral_landscape.webp')
    expect(backgroundFile('coral', 600, 1000)).toBe('bg_coral_portrait.webp')
    expect(backgroundFile('deepsea', 800, 800)).toBe('bg_deepsea_landscape.webp')
    expect(backgroundFile('freshwater', 390, 700)).toBe('bg_freshwater_portrait.webp')
  })
})

describe('coverRect', () => {
  it('scales a wide picture up to fill a tall canvas and centres it', () => {
    const r = coverRect(1920, 1080, 600, 1000)
    expect(r.h).toBeCloseTo(1000, 6)
    expect(r.w).toBeGreaterThanOrEqual(600)
    expect(r.x).toBeCloseTo((600 - r.w) / 2, 6)
    expect(r.y).toBeCloseTo(0, 6)
  })

  it('is the whole canvas when the shapes match', () => {
    expect(coverRect(1920, 1080, 960, 540)).toEqual({ x: 0, y: 0, w: 960, h: 540 })
  })

  it('never leaves an empty edge', () => {
    const r = coverRect(1080, 1920, 1280, 720)
    expect(r.x).toBeLessThanOrEqual(0)
    expect(r.y).toBeLessThanOrEqual(0)
    expect(r.x + r.w).toBeGreaterThanOrEqual(1280)
    expect(r.y + r.h).toBeGreaterThanOrEqual(720)
  })
})

describe('ZONE_LABELS', () => {
  it('names every zone', () => {
    expect(ZONE_LABELS).toEqual({ freshwater: '淡水缸', coral: '珊瑚礁缸', deepsea: '深海缸' })
  })
})
