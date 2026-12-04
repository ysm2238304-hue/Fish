import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FURNITURE, MAX_FURNITURE, furnitureById } from '../../src/data/furniture'

describe('furniture catalogue', () => {
  it('has unique ids, positive integer prices and charm 0..4', () => {
    expect(new Set(FURNITURE.map((f) => f.id)).size).toBe(FURNITURE.length)
    for (const f of FURNITURE) {
      expect(Number.isInteger(f.price) && f.price > 0, `${f.id} price`).toBe(true)
      expect(Number.isInteger(f.charm) && f.charm >= 0 && f.charm <= 4, `${f.id} charm`).toBe(true)
    }
  })
  it('points every item at a model file that exists', () => {
    for (const f of FURNITURE) expect(existsSync(`public/assets/models/${f.file}`), f.file).toBe(true)
  })
  it('gives wall items no footprint and floor items one; rugs are walkable', () => {
    for (const f of FURNITURE) {
      if (f.kind === 'wall') expect(f.footprint, f.id).toBeUndefined()
      if (f.kind === 'floor') expect(f.footprint, f.id).toBeDefined()
      if (f.kind === 'rug') expect(f.footprint, f.id).toBeUndefined()
    }
  })
  it('looks items up by id and names the seats of benches and sofas', () => {
    expect(furnitureById('prop_bench')?.seats).toBe(2)
    expect(furnitureById('prop_sofa_two')?.seats).toBe(2)
    expect(furnitureById('nope')).toBeUndefined()
  })
  it('caps the placed furniture at 60', () => {
    expect(MAX_FURNITURE).toBe(60)
  })
})
