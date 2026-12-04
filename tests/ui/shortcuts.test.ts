import { describe, expect, it } from 'vitest'
import { shortcutFor, type ShortcutContext } from '../../src/ui/shortcuts'

const base: ShortcutContext = { typing: false, overlay: false, scene: 'aquarium3d', building: false }
const ctx = (o: Partial<ShortcutContext> = {}): ShortcutContext => ({ ...base, ...o })

describe('shortcutFor', () => {
  it('1 and 2 switch between the 2D tank and the 3D hall', () => {
    expect(shortcutFor('1', ctx())).toBe('tank2d')
    expect(shortcutFor('2', ctx({ scene: 'tank2d' }))).toBe('aquarium3d')
  })
  it('B starts tidying only in the 3D hall and not while already building', () => {
    expect(shortcutFor('b', ctx())).toBe('build')
    expect(shortcutFor('B', ctx())).toBe('build')
    expect(shortcutFor('b', ctx({ scene: 'tank2d' }))).toBeNull()
    expect(shortcutFor('b', ctx({ building: true }))).toBeNull()
  })
  it('O, M, K and ? open orders, the memorial book, the save sheet and the help', () => {
    expect(shortcutFor('o', ctx())).toBe('orders')
    expect(shortcutFor('m', ctx())).toBe('memorial')
    expect(shortcutFor('k', ctx())).toBe('backup')
    expect(shortcutFor('?', ctx())).toBe('help')
  })
  it('does nothing while something is being typed in', () => {
    for (const key of ['1', '2', 'b', 'o', 'm', 'k', '?', 'Escape']) expect(shortcutFor(key, ctx({ typing: true }))).toBeNull()
  })
  it('with a sheet open only Escape (close) and ? work', () => {
    expect(shortcutFor('Escape', ctx({ overlay: true }))).toBe('close')
    expect(shortcutFor('?', ctx({ overlay: true }))).toBe('help')
    for (const key of ['1', '2', 'b', 'o', 'm', 'k']) expect(shortcutFor(key, ctx({ overlay: true }))).toBeNull()
  })
  it('leaves Escape to the build mode when no sheet is open, and ignores other keys', () => {
    expect(shortcutFor('Escape', ctx())).toBeNull()
    for (const key of ['w', 'a', 's', 'd', 'e', 'f', 'r', 'z', 'x', 'Enter']) expect(shortcutFor(key, ctx())).toBeNull()
  })
})
