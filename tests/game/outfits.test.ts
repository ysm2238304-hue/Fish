import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { OUTFITS, outfitKey, outfitsFor } from '../../src/data/outfits'
import { CharacterError, createCharacter, setOutfit } from '../../src/game/character'
import { STAR_AT } from '../../src/game/orders'
import { parseSave } from '../../src/storage/migrate'
import { sampleSave } from '../helpers'

const withStars = (stars: number) => ({ ...sampleSave(), reputation: STAR_AT[stars - 1] })
const code = (fn: () => unknown) => {
  try { fn() } catch (e) { return (e as CharacterError).code }
  return null
}

describe('outfit list', () => {
  it('has six outfits with unique ids, star needs from 1 to 5, and a picture each', () => {
    expect(OUTFITS).toHaveLength(6)
    expect(new Set(OUTFITS.map((o) => o.id)).size).toBe(6)
    for (const o of OUTFITS) {
      expect(o.minStars).toBeGreaterThanOrEqual(1)
      expect(o.minStars).toBeLessThanOrEqual(5)
      expect(existsSync(join(__dirname, '../../public/assets/characters', `${outfitKey('keeper_01', o.id)}.webp`)), o.id).toBe(true)
    }
  })
  it('only the first keeper has outfits so far', () => {
    expect(outfitsFor('keeper_01')).toHaveLength(6)
    expect(outfitsFor('keeper_02')).toEqual([])
    expect(outfitsFor(null)).toEqual([])
  })
  it('names the picture after keeper and outfit', () => {
    expect(outfitKey('keeper_01', 'diver')).toBe('keeper_01_outfit_diver')
  })
})

describe('setOutfit', () => {
  it('puts an outfit on once the stars are there, and takes it off with null', () => {
    const first = OUTFITS.find((o) => o.minStars === 1)!
    const on = setOutfit(withStars(1), first.id)
    expect(on.player.outfit).toBe(first.id)
    expect(setOutfit(on, null).player.outfit ?? null).toBeNull()
  })
  it('refuses an outfit that is still locked, an unknown one, and a keeper with none', () => {
    const hard = OUTFITS.find((o) => o.minStars >= 3)!
    expect(code(() => setOutfit(withStars(1), hard.id))).toBe('locked-outfit')
    expect(code(() => setOutfit(withStars(5), 'nope'))).toBe('bad-outfit')
    const other = { ...withStars(5), player: { ...sampleSave().player, avatar: 'keeper_02' } }
    expect(code(() => setOutfit(other, OUTFITS[0].id))).toBe('bad-outfit')
  })
  it('changing the keeper takes the outfit off', () => {
    const first = OUTFITS.find((o) => o.minStars === 1)!
    const on = setOutfit(withStars(1), first.id)
    expect(createCharacter(on, '小魚館', 'keeper_02').player.outfit ?? null).toBeNull()
    expect(createCharacter(on, '小魚館', 'keeper_01').player.outfit).toBe(first.id)
  })
})

describe('saving', () => {
  it('keeps a saved outfit, defaults to none, and rejects junk', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    expect(parseSave(raw).player.outfit ?? null).toBeNull()
    raw.player.outfit = 'diver'
    expect(parseSave(raw).player.outfit).toBe('diver')
    raw.player.outfit = 5
    expect(() => parseSave(raw)).toThrow()
  })
})
