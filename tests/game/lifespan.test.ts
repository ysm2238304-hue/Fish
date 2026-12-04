import { describe, it, expect } from 'vitest'
import { GRACE_MS, retireOldFish } from '../../src/game/lifespan'
import { Game } from '../../src/game/game'
import { loadOrCreate } from '../../src/game/newSave'
import { SIM_CONFIG } from '../../src/sim/config'
import { createFish } from '../../src/sim/fish'
import { parseSave } from '../../src/storage/migrate'
import type { SaveData, SaveStore } from '../../src/storage/types'
import { NOW, sampleSave } from '../helpers'

const old = (id: string, speciesId = 1) => ({ ...createFish(id, speciesId, 'adult'), ageMs: SIM_CONFIG.lifespanMs + 1 })

describe('lifespan', () => {
  it('is long: more than a month, so a few weeks away costs nothing', () => {
    expect(SIM_CONFIG.lifespanMs).toBeGreaterThan(30 * 86_400_000)
  })
})

describe('retireOldFish', () => {
  it('turns fish past their lifespan into memorial pearls and keeps the rest', () => {
    const s: SaveData = { ...sampleSave(), fish: [old('a', 3), createFish('b', 2, 'adult')], memorial: [] }
    const out = retireOldFish(s, NOW)
    expect(out.fish.map((f) => f.id)).toEqual(['b'])
    expect(out.memorial).toEqual([{ fishId: 'a', speciesId: 3, diedAt: NOW, livedMs: SIM_CONFIG.lifespanMs + 1 }])
  })
  it('returns the very same save when nobody is old enough', () => {
    const s = sampleSave()
    expect(retireOldFish(s, NOW)).toBe(s)
  })
  it('keeps earlier pearls and does not retire a fish twice', () => {
    const s: SaveData = { ...sampleSave(), fish: [old('a')], memorial: [{ fishId: 'z', speciesId: 1, diedAt: 5, livedMs: 9 }] }
    const once = retireOldFish(s, NOW)
    expect(once.memorial.map((m) => m.fishId)).toEqual(['z', 'a'])
    expect(retireOldFish(once, NOW + 1)).toBe(once)
  })
  it('does not retire eggs however old the number says', () => {
    const s: SaveData = { ...sampleSave(), fish: [{ ...createFish('e', 1, 'egg'), ageMs: SIM_CONFIG.lifespanMs * 2 }] }
    expect(retireOldFish(s, NOW)).toBe(s)
  })
})

describe('Game and loading', () => {
  it('retires fish while the game runs', () => {
    const g = new Game({ ...sampleSave(), fish: [{ ...createFish('a', 1, 'adult'), ageMs: SIM_CONFIG.lifespanMs - 1000, satiety: 100 }] }, NOW)
    g.tick(NOW + 5000)
    expect(g.save.fish).toHaveLength(0)
    expect(g.save.memorial).toHaveLength(1)
  })
  it('lets nothing die while the player is away: a fish whose time ran out gets one more day', async () => {
    const stored: SaveData = { ...sampleSave(), savedAt: NOW, fish: [{ ...createFish('a', 1, 'adult'), ageMs: SIM_CONFIG.lifespanMs - 1000 }] }
    const store: SaveStore = { load: async () => stored, save: async () => {}, clear: async () => {} }
    const s = await loadOrCreate(store, NOW + 30 * 86_400_000)
    expect(s.fish).toHaveLength(1)
    expect(s.memorial).toHaveLength(0)
    expect(s.fish[0].ageMs).toBe(SIM_CONFIG.lifespanMs - GRACE_MS)
    const g = new Game(s, NOW)
    g.tick(NOW + GRACE_MS + 1000)
    expect(g.save.fish).toHaveLength(0)
    expect(g.save.memorial).toHaveLength(1)
  })
  it('leaves a fish that was already past its time before leaving to retire at once', async () => {
    const stored: SaveData = { ...sampleSave(), savedAt: NOW, fish: [old('a')] }
    const store: SaveStore = { load: async () => stored, save: async () => {}, clear: async () => {} }
    const s = await loadOrCreate(store, NOW + 1000)
    expect(s.memorial).toHaveLength(1)
  })
  it('keeps the pearls in snapshots', () => {
    const g = new Game({ ...sampleSave(), memorial: [{ fishId: 'z', speciesId: 1, diedAt: 5, livedMs: 9 }] }, NOW)
    const snap = g.snapshot(NOW)
    expect(snap.memorial).toEqual(g.save.memorial)
    expect(snap.memorial).not.toBe(g.save.memorial)
  })
})

describe('parseSave and pearls', () => {
  it('gives an old save an empty memorial', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    delete raw.memorial
    expect(parseSave(raw).memorial).toEqual([])
  })
  it('keeps valid pearls and rejects malformed ones', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    raw.memorial = [{ fishId: 'z', speciesId: 1, diedAt: 5, livedMs: 9 }]
    expect(parseSave(raw).memorial).toHaveLength(1)
    raw.memorial = [{ fishId: 'z' }]
    expect(() => parseSave(raw)).toThrow()
    raw.memorial = 'x'
    expect(() => parseSave(raw)).toThrow()
  })
})

describe('livedDays', () => {
  it('counts whole days, at least one', async () => {
    const { livedDays } = await import('../../src/game/lifespan')
    expect(livedDays(0)).toBe(1)
    expect(livedDays(86_400_000 * 45 + 5)).toBe(45)
  })
})
