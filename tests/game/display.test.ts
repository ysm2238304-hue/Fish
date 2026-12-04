import { describe, it, expect } from 'vitest'
import { DISPLAY_BONUS, DISPLAY_CAP, coinRateFor } from '../../src/data/economy'
import { buyFish, setDisplayed, shownCount, EconomyError } from '../../src/game/economy'
import { createNewSave } from '../../src/game/newSave'
import { SPECIES } from '../../src/data/species'
import { createFish } from '../../src/sim/fish'
import { parseSave } from '../../src/storage/migrate'
import { NOW, sampleSave } from '../helpers'

const inZone = (zone: string) => SPECIES.filter((s) => s.zone === zone && s.kind === 'original')
const adult = (id: string, speciesId: number, shown = false) => ({ ...createFish(id, speciesId, 'adult'), shown })
const code = (fn: () => unknown) => {
  try { fn() } catch (e) { return (e as EconomyError).code }
  return null
}

describe('display limits', () => {
  it('has a cap per tank that matches what the hall shows (six, six, three tubes)', () => {
    expect(DISPLAY_CAP).toEqual({ freshwater: 6, coral: 6, deepsea: 3 })
  })
})

describe('earning more on display', () => {
  it('a fish on display earns the bonus on top of the normal rate', () => {
    const dirt = { freshwater: 0, coral: 0, deepsea: 0 }
    const plain = coinRateFor(adult('a', 1, false), dirt)
    expect(coinRateFor(adult('a', 1, true), dirt)).toBeCloseTo(plain * DISPLAY_BONUS, 12)
  })
})

describe('setDisplayed', () => {
  it('puts a fish on display and takes it back', () => {
    const s = { ...sampleSave(), fish: [adult('a', 1)] }
    const on = setDisplayed(s, 'a', true)
    expect(on.fish[0].shown).toBe(true)
    expect(setDisplayed(on, 'a', false).fish[0].shown).toBe(false)
  })
  it('refuses when that tank is full, but other tanks are unaffected', () => {
    const ids = inZone('freshwater').slice(0, 7).map((s) => s.id)
    const fish = ids.map((id, i) => adult(`f${i}`, id, i < DISPLAY_CAP.freshwater))
    const coral = adult('c', inZone('coral')[0].id)
    const s = { ...sampleSave(), fish: [...fish, coral] }
    expect(code(() => setDisplayed(s, 'f6', true))).toBe('display-full')
    expect(setDisplayed(s, 'c', true).fish.find((f) => f.id === 'c')?.shown).toBe(true)
  })
  it('refuses an egg and an unknown fish', () => {
    const s = { ...sampleSave(), fish: [{ ...createFish('e', 1), shown: false }] }
    expect(code(() => setDisplayed(s, 'e', true))).toBe('too-young')
    expect(code(() => setDisplayed(s, 'zzz', true))).toBe('not-found')
  })
  it('does nothing and changes nothing when the fish is already as asked', () => {
    const s = { ...sampleSave(), fish: [adult('a', 1, true)] }
    expect(setDisplayed(s, 'a', true)).toBe(s)
  })
  it('counts the fish on display by tank', () => {
    const s = { ...sampleSave(), fish: [adult('a', 1, true), adult('b', 2, true), adult('c', 36, true), adult('d', 3, false)] }
    expect(shownCount(s, 'freshwater')).toBe(2)
    expect(shownCount(s, 'coral')).toBe(1)
    expect(shownCount(s, 'deepsea')).toBe(0)
  })
})

describe('where new fish go', () => {
  it('a bought fish goes on display while there is room, and stays in the back once the tank is full', () => {
    const fresh = inZone('freshwater')
    let s = { ...createNewSave(NOW), fish: [] as ReturnType<typeof adult>[], player: { ...createNewSave(NOW).player, coins: 5000 } }
    for (let i = 0; i < DISPLAY_CAP.freshwater + 1; i++) s = buyFish(s, fresh[i].id, `n${i}`) as typeof s
    expect(s.fish.filter((f) => f.shown)).toHaveLength(DISPLAY_CAP.freshwater)
    expect(s.fish[DISPLAY_CAP.freshwater].shown).toBe(false)
  })
  it('the starter fish are all on display', () => {
    expect(createNewSave(NOW).fish.every((f) => f.shown)).toBe(true)
  })
})

describe('old saves', () => {
  it('put the first fish of each tank on display, up to the cap, when the save has no display flag', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    const ids = inZone('freshwater').slice(0, 8).map((s) => s.id)
    raw.fish = ids.map((id, i) => ({ ...createFish(`f${i}`, id, 'adult') }))
    for (const f of raw.fish) delete f.shown
    const out = parseSave(raw)
    expect(out.fish.filter((f) => f.shown)).toHaveLength(DISPLAY_CAP.freshwater)
    expect(out.fish.slice(0, 6).every((f) => f.shown)).toBe(true)
  })
  it('keeps a saved flag and rejects junk', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    raw.fish[0].shown = false
    expect(parseSave(raw).fish[0].shown).toBe(false)
    raw.fish[0].shown = 'x'
    expect(() => parseSave(raw)).toThrow()
  })
})
