import { describe, it, expect } from 'vitest'
import { ANIMS } from '../../src/data/types'
import { animStyle, bobOffset, initialSwimmer } from '../../src/scenes/tank2d/motion'

const bounds = { w: 400, h: 600 }

describe('animStyle', () => {
  it('describes every motion type', () => {
    for (const a of ANIMS) {
      const st = animStyle(a)
      expect(st.speed, a).toBeGreaterThan(0)
      expect(st.yMin, a).toBeGreaterThanOrEqual(0)
      expect(st.yMax, a).toBeLessThanOrEqual(1)
      expect(st.yMin, a).toBeLessThanOrEqual(st.yMax)
    }
  })
  it('keeps ordinary swimmers as before', () => {
    expect(animStyle('swim')).toMatchObject({ speed: 1, bobPx: 0 })
  })
})

describe('initialSwimmer by motion type', () => {
  it('puts bottom dwellers low and jellyfish higher up, within the type band', () => {
    for (let i = 0; i < 30; i++) {
      const b = initialSwimmer(`b${i}`, bounds, 'bottom')
      expect(b.y).toBeGreaterThanOrEqual(bounds.h * animStyle('bottom').yMin - 1e-9)
      expect(b.y).toBeLessThanOrEqual(bounds.h * animStyle('bottom').yMax + 1e-9)
      expect(b.y).toBeGreaterThan(bounds.h * 0.7)
      const j = initialSwimmer(`j${i}`, bounds, 'jelly')
      expect(j.y).toBeLessThan(bounds.h * 0.75)
    }
  })
  it('is slower for slow types', () => {
    for (let i = 0; i < 20; i++) {
      expect(Math.abs(initialSwimmer(`s${i}`, bounds, 'jelly').vx)).toBeLessThan(Math.abs(initialSwimmer(`s${i}`, bounds, 'swim').vx))
    }
  })
  it('keeps glass climbers on a side wall', () => {
    for (let i = 0; i < 20; i++) {
      const g = initialSwimmer(`g${i}`, bounds, 'glass_stick')
      expect(g.x < bounds.w * 0.15 || g.x > bounds.w * 0.85).toBe(true)
    }
  })
  it('defaults to the old behaviour', () => {
    expect(initialSwimmer('x', bounds)).toEqual(initialSwimmer('x', bounds, 'swim'))
  })
})

describe('bobOffset', () => {
  it('is zero for plain swimmers and bounded by the amplitude for others', () => {
    expect(bobOffset('swim', 12345, 'a')).toBe(0)
    for (let t = 0; t < 20_000; t += 777) {
      expect(Math.abs(bobOffset('jelly', t, 'a'))).toBeLessThanOrEqual(animStyle('jelly').bobPx + 1e-9)
    }
  })
  it('differs between fish so a group does not move in lockstep', () => {
    expect(bobOffset('jelly', 3000, 'a')).not.toBe(bobOffset('jelly', 3000, 'zzz'))
  })
})
