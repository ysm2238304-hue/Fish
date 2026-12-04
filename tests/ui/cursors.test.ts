import { describe, expect, it } from 'vitest'
import { CURSOR_NAMES, CURSORS, cursorCss, installCursors, rippleAt } from '../../src/ui/cursors'

describe('cursors', () => {
  it('draws the five cursors', () => {
    expect([...CURSOR_NAMES]).toEqual(['arrow', 'hand', 'grab', 'grabbing', 'build'])
  })
  it.each(CURSOR_NAMES)('%s is a small, well-formed svg with its hotspot on the picture', (name) => {
    const c = CURSORS[name]
    expect(c.svg.startsWith('<svg')).toBe(true)
    expect(c.svg.trimEnd().endsWith('</svg>')).toBe(true)
    expect(c.size).toBeLessThanOrEqual(32)
    expect(c.svg).toContain(`width="${c.size}"`)
    expect(c.svg).toContain(`height="${c.size}"`)
    expect(c.hotspot.x).toBeGreaterThanOrEqual(0)
    expect(c.hotspot.x).toBeLessThan(c.size)
    expect(c.hotspot.y).toBeGreaterThanOrEqual(0)
    expect(c.hotspot.y).toBeLessThan(c.size)
  })
  it.each(CURSOR_NAMES)('%s becomes a css cursor with a data url and a plain fallback', (name) => {
    const css = cursorCss(name)
    const m = /^url\("data:image\/svg\+xml,([^"]*)"\) (\d+) (\d+), (\w+)$/.exec(css)
    expect(m).not.toBeNull()
    const payload = m![1]
    expect(payload).not.toMatch(/[<>#" ]/) // all encoded
    expect(decodeURIComponent(payload)).toBe(CURSORS[name].svg)
    expect([Number(m![2]), Number(m![3])]).toEqual([CURSORS[name].hotspot.x, CURSORS[name].hotspot.y])
  })
  it('installs the cursors as css variables', () => {
    const set = new Map<string, string>()
    installCursors({ style: { setProperty: (k: string, v: string) => set.set(k, v) } } as unknown as HTMLElement)
    expect([...set.keys()].sort()).toEqual(CURSOR_NAMES.map((n) => `--cursor-${n}`).sort())
    expect(set.get('--cursor-hand')).toBe(cursorCss('hand'))
  })
})

describe('rippleAt', () => {
  it('starts small and solid, ends large and gone', () => {
    expect(rippleAt(0)).toEqual({ scale: 0.3, opacity: 1 })
    expect(rippleAt(800)).toEqual({ scale: 1.4, opacity: 0 })
  })
  it('only grows and fades in between, and stays gone after', () => {
    let prev = rippleAt(0)
    for (let t = 50; t <= 800; t += 50) {
      const r = rippleAt(t)
      expect(r.scale).toBeGreaterThanOrEqual(prev.scale)
      expect(r.opacity).toBeLessThanOrEqual(prev.opacity)
      prev = r
    }
    expect(rippleAt(5000)).toEqual({ scale: 1.4, opacity: 0 })
    expect(rippleAt(-10)).toEqual({ scale: 0.3, opacity: 1 })
  })
})
