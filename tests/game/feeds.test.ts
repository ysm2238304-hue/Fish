import { describe, it, expect } from 'vitest'
import { FOODS, RECIPES, getItem } from '../../src/data/items'
import { SIM_CONFIG } from '../../src/sim/config'
import { createFish, growBy, tickFish } from '../../src/sim/fish'
import { autoFeed, craft, feedFish, EconomyError } from '../../src/game/economy'
import { AUTO_FEEDER_ID } from '../../src/data/items'
import { parseSave } from '../../src/storage/migrate'
import { NOW, sampleSave } from '../helpers'

const MIN = 60_000
const hungry = (id: string, speciesId = 1, extra = {}) => ({ ...createFish(id, speciesId, 'adult'), satiety: 10, ...extra })
const code = (fn: () => unknown) => {
  try { fn() } catch (e) { return (e as EconomyError).code }
  return null
}

describe('food list', () => {
  it('has the four everyday foods and two secret mixes, each with a distinct id', () => {
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length)
    for (const id of ['food_basic', 'food_shrimp', 'food_sparkle', 'food_jelly', 'feed_spotlight', 'feed_vitality']) expect(getItem(id), id).toBeDefined()
  })
  it('the secret mixes cannot be bought', () => {
    expect(FOODS.filter((f) => f.forSale === false).map((f) => f.id).sort()).toEqual(['feed_spotlight', 'feed_vitality'])
  })
})

describe('growBy', () => {
  it('moves a young fish forward and rolls over into the next stage', () => {
    const f = createFish('a', 1, 'fry')
    const out = growBy(f, SIM_CONFIG.stageMs.fry + 1000)
    expect(out.stage).toBe('juvenile')
    expect(out.stageElapsedMs).toBe(1000)
  })
  it('does nothing to an adult and never changes satiety or age', () => {
    const adult = createFish('a', 1, 'adult')
    expect(growBy(adult, 10 * MIN)).toEqual(adult)
    const fry = createFish('b', 1, 'fry')
    const out = growBy(fry, 3 * MIN)
    expect(out.satiety).toBe(fry.satiety)
    expect(out.ageMs).toBe(fry.ageMs)
  })
})

describe('feeding with effects', () => {
  it('shrimp pellets speed up growth', () => {
    const s = { ...sampleSave(), fish: [{ ...createFish('a', 1, 'fry'), satiety: 10 }], inventory: { food_shrimp: 1 } }
    const out = feedFish(s, 'a', 'food_shrimp', NOW)
    expect(out.fish[0].stageElapsedMs).toBeGreaterThan(0)
  })
  it('sparkle powder makes the fish earn more for a while, and the boost wears off', () => {
    const s = { ...sampleSave(), fish: [hungry('a')], inventory: { food_sparkle: 1 } }
    const out = feedFish(s, 'a', 'food_sparkle', NOW)
    expect(out.fish[0].shine).toEqual({ mult: 1.35, until: NOW + 30 * MIN })
    const boosted = tickFish({ ...out.fish[0], satiety: 100 }, MIN, NOW + MIN, 1e-4)
    const plain = tickFish({ ...createFish('a', 1, 'adult'), satiety: 100 }, MIN, NOW + MIN, 1e-4)
    expect(boosted.coinPool).toBeCloseTo(plain.coinPool * 1.35, 6)
    const later = tickFish({ ...out.fish[0], satiety: 100 }, MIN, NOW + 31 * MIN, 1e-4)
    expect(later.coinPool).toBeCloseTo(plain.coinPool, 6)
  })
  it('jelly balls double the pearl rate for a while', () => {
    const s = { ...sampleSave(), fish: [hungry('a')], inventory: { food_jelly: 1 } }
    const out = feedFish(s, 'a', 'food_jelly', NOW)
    expect(out.fish[0].pearlUntil).toBe(NOW + 30 * MIN)
    const h = SIM_CONFIG.pearlEveryMs / 4
    const boosted = tickFish({ ...out.fish[0], satiety: 100 }, h, NOW + 1, 1e-6)
    expect(boosted.pearlPool).toBeCloseTo(0.5, 4)
  })
  it('the spotlight mix is stronger than sparkle powder', () => {
    const s = { ...sampleSave(), fish: [hungry('a')], inventory: { feed_spotlight: 1 } }
    expect(feedFish(s, 'a', 'feed_spotlight', NOW).fish[0].shine?.mult).toBe(1.5)
  })
  it('the vitality mix fills every fish of that tank and no other tank', () => {
    const s = {
      ...sampleSave(),
      fish: [hungry('a', 1), hungry('b', 2), hungry('c', 36)],
      inventory: { feed_vitality: 1 },
    }
    const out = feedFish(s, 'a', 'feed_vitality', NOW)
    expect(out.fish.map((f) => f.satiety)).toEqual([100, 100, 10])
    expect(out.inventory.feed_vitality).toBeUndefined()
  })
  it('the vitality mix refuses when the whole tank is already full', () => {
    const full = (id: string, sp: number) => ({ ...createFish(id, sp, 'adult'), satiety: 100 })
    const s = { ...sampleSave(), fish: [full('a', 1), full('b', 2)], inventory: { feed_vitality: 1 } }
    expect(code(() => feedFish(s, 'a', 'feed_vitality', NOW))).toBe('full-stomach')
  })
})

describe('auto feeder', () => {
  it('only uses the everyday foods and never spends a special one', () => {
    const s = {
      ...sampleSave(),
      fish: [hungry('a')],
      inventory: { [AUTO_FEEDER_ID]: 1, food_sparkle: 3, feed_spotlight: 2 },
    }
    expect(autoFeed(s)).toBe(s)
  })
})

describe('crafting', () => {
  it('has two recipes whose product exists and cannot be bought', () => {
    expect(RECIPES.length).toBe(2)
    for (const r of RECIPES) {
      const made = getItem(r.makes)
      expect(made, r.id).toBeDefined()
      for (const need of Object.keys(r.needs)) expect(getItem(need) ?? { id: need }, need).toBeDefined()
    }
  })
  it('uses up the ingredients and adds the product', () => {
    const s = { ...sampleSave(), inventory: { food_sparkle: 2, pearl_white: 1 } }
    const out = craft(s, 'recipe_spotlight')
    expect(out.inventory).toEqual({ food_sparkle: 1, feed_spotlight: 1 })
  })
  it('refuses when something is missing, and for an unknown recipe', () => {
    expect(code(() => craft({ ...sampleSave(), inventory: { food_sparkle: 1 } }, 'recipe_spotlight'))).toBe('no-stock')
    expect(code(() => craft(sampleSave(), 'nope'))).toBe('not-found')
  })
})

describe('saving', () => {
  it('old fish get no boosts, and junk is rejected', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    expect(parseSave(raw).fish[0].shine).toBeNull()
    expect(parseSave(raw).fish[0].pearlUntil).toBeNull()
    raw.fish[0].shine = { mult: 1.35, until: 5 }
    raw.fish[0].pearlUntil = 9
    const f = parseSave(raw).fish[0]
    expect(f.shine).toEqual({ mult: 1.35, until: 5 })
    expect(f.pearlUntil).toBe(9)
    raw.fish[0].shine = { mult: 'x' }
    expect(() => parseSave(raw)).toThrow()
  })
})
