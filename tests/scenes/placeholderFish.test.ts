import { describe, it, expect } from 'vitest'
import { placeholderHue, drawPlaceholderFish } from '../../src/scenes/tank2d/placeholderFish'
import { getSpecies } from '../../src/data/species'

describe('placeholderHue', () => {
  it('is (id * 47) % 360 and stable', () => {
    expect(placeholderHue(1)).toBe(47)
    expect(placeholderHue(1)).toBe(placeholderHue(1))
  })

  it('gives each of the 100 species its own hue inside [0, 360)', () => {
    const hues = Array.from({ length: 100 }, (_, i) => placeholderHue(i + 1))
    expect(new Set(hues).size).toBe(100)
    for (const h of hues) {
      expect(h).toBeGreaterThanOrEqual(0)
      expect(h).toBeLessThan(360)
    }
  })
})

describe('drawPlaceholderFish', () => {
  function recordingContext() {
    const calls: string[] = []
    const fills: string[] = []
    const handler: ProxyHandler<object> = {
      get(_t, prop: string) {
        if (prop === 'fillStyle') return ''
        return (...args: unknown[]) => { calls.push(`${prop}(${args.join(',')})`) }
      },
      set(_t, prop: string, value: unknown) {
        if (prop === 'fillStyle') fills.push(String(value))
        return true
      },
    }
    return { ctx: new Proxy({}, handler) as unknown as CanvasRenderingContext2D, calls, fills }
  }

  it('paints with the species hue and keeps save/restore balanced', () => {
    const { ctx, calls, fills } = recordingContext()
    drawPlaceholderFish(ctx, getSpecies(1), 100, 80, 1, 1)
    expect(fills.some((f) => f.startsWith('hsl(47'))).toBe(true)
    expect(calls.filter((c) => c.startsWith('save')).length).toBe(calls.filter((c) => c.startsWith('restore')).length)
    expect(calls.some((c) => c.startsWith('ellipse'))).toBe(true)
  })

  it('mirrors horizontally when facing left', () => {
    const right = recordingContext()
    const left = recordingContext()
    drawPlaceholderFish(right.ctx, getSpecies(1), 100, 80, 2, 1)
    drawPlaceholderFish(left.ctx, getSpecies(1), 100, 80, 2, -1)
    expect(right.calls).toContain('scale(2,2)')
    expect(left.calls).toContain('scale(-2,2)')
  })
})
