import { describe, expect, it } from 'vitest'
import { PALETTE } from '../../src/data/palette'
import { offPalette } from '../../scripts/style-audit-lib'

describe('palette', () => {
  it('names the shared materials the hall is built from', () => {
    for (const n of ['navy', 'wall_white', 'wood', 'tile_beige', 'teal_trim']) expect(PALETTE).toContain(n)
  })
})

describe('offPalette', () => {
  it('lists the materials outside the palette, once each, in order', () => {
    const gltf = { materials: [{ name: 'wood' }, { name: 'plank_1' }, { name: 'plank_1' }, { name: 'navy' }, { name: 'wall_cream' }] }
    expect(offPalette(gltf)).toEqual(['plank_1', 'wall_cream'])
  })
  it('is empty for a model with no materials or only palette ones', () => {
    expect(offPalette({})).toEqual([])
    expect(offPalette({ materials: [{ name: 'navy' }, { name: 'wood' }] })).toEqual([])
  })
})
