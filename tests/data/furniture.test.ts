import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FURNITURE, FURNITURE_CATEGORIES, MAX_FURNITURE, furnitureById } from '../../src/data/furniture'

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

describe('tank modules in the catalogue', () => {
  const tanks = FURNITURE.filter((f) => f.tank)
  it('has the four models with capacity 1, 2, 3 and 4', () => {
    expect(tanks.map((t) => [t.id, t.tank?.capacity])).toEqual([
      ['prop_tank_mini_desk', 1], ['prop_tank_column', 2], ['prop_tank_island', 3], ['prop_tank_wall_long', 4],
    ])
  })
  it('puts them in their own category and gives each a footprint and a price that grows with capacity', () => {
    expect(FURNITURE_CATEGORIES).toContain('展示缸')
    for (const t of tanks) {
      expect(t.category).toBe('展示缸')
      expect(t.kind).toBe('floor')
      expect(t.footprint).toBeDefined()
    }
    expect(tanks.map((t) => t.price)).toEqual([200, 450, 800, 1200])
  })
})
