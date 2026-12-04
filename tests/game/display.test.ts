import { describe, it, expect } from 'vitest'
import { DISPLAY_BONUS, BASE_DISPLAY_CAP, coinRateFor } from '../../src/data/economy'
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
    expect(BASE_DISPLAY_CAP).toEqual({ freshwater: 6, coral: 6, deepsea: 3 })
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
    const fish = ids.map((id, i) => adult(`f${i}`, id, i < BASE_DISPLAY_CAP.freshwater))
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
    for (let i = 0; i < BASE_DISPLAY_CAP.freshwater + 1; i++) s = buyFish(s, fresh[i].id, `n${i}`) as typeof s
    expect(s.fish.filter((f) => f.shown)).toHaveLength(BASE_DISPLAY_CAP.freshwater)
    expect(s.fish[BASE_DISPLAY_CAP.freshwater].shown).toBe(false)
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
    expect(out.fish.filter((f) => f.shown)).toHaveLength(BASE_DISPLAY_CAP.freshwater)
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

import { MAX_TANK_MODULES, type PlacedFurniture } from '../../src/data/furniture'
import { buyFurniture, moveFurniture, placeFurniture, stowFurniture } from '../../src/game/furniture'
import { displayCap, tankSlots } from '../../src/game/tanks'

describe('tank modules raise the display cap', () => {
  const rich = () => ({ ...sampleSave(), player: { ...sampleSave().player, coins: 100_000 } })
  const okCheck = () => 'ok' as const
  const withTank = (save: ReturnType<typeof rich>, itemId: string, zone: 'freshwater' | 'coral' | 'deepsea', uid = `t${save.furniture.length}`) =>
    placeFurniture(buyFurniture(save, itemId), itemId, { x: save.furniture.length, z: 8, rot: 0, zone }, uid, okCheck)

  it('displayCap equals the base cap when no tank is placed', () => {
    expect(displayCap(rich(), 'freshwater')).toBe(6)
    expect(displayCap(rich(), 'deepsea')).toBe(3)
    expect(tankSlots(rich())).toEqual([])
  })
  it('a placed mini tank on freshwater adds 1 to freshwater only', () => {
    const s = withTank(rich(), 'prop_tank_mini_desk', 'freshwater')
    expect(displayCap(s, 'freshwater')).toBe(7)
    expect(displayCap(s, 'coral')).toBe(6)
    expect(displayCap(s, 'deepsea')).toBe(3)
    expect(tankSlots(s)).toEqual([{ uid: 't0', zone: 'freshwater', capacity: 1 }])
  })
  it('each model adds its own capacity (1, 2, 3, 4)', () => {
    let s = rich()
    for (const [id, add] of [['prop_tank_mini_desk', 1], ['prop_tank_column', 2], ['prop_tank_island', 3], ['prop_tank_wall_long', 4]] as const) {
      const before = displayCap(s, 'coral')
      s = withTank(s, id, 'coral')
      expect(displayCap(s, 'coral') - before, id).toBe(add)
    }
  })
  it('a tank in stock but not placed adds nothing', () => {
    const s = buyFurniture(rich(), 'prop_tank_island')
    expect(displayCap(s, 'freshwater')).toBe(6)
  })
  it('setDisplayed refuses past the raised cap and accepts up to it', () => {
    const ids = inZone('freshwater').slice(0, 8).map((x) => x.id)
    const fish = ids.map((id, i) => adult(`f${i}`, id, i < 6))
    const full = { ...rich(), fish }
    expect(code(() => setDisplayed(full, 'f6', true))).toBe('display-full')
    const raised = withTank(full, 'prop_tank_mini_desk', 'freshwater')
    const seven = setDisplayed(raised, 'f6', true)
    expect(shownCount(seven, 'freshwater')).toBe(7)
    expect(code(() => setDisplayed(seven, 'f7', true))).toBe('display-full')
  })
  it('a bought fish is put on display while the raised cap has room', () => {
    const s0 = withTank({ ...rich(), fish: [] as ReturnType<typeof adult>[] }, 'prop_tank_column', 'freshwater')
    let s = s0
    const fresh = inZone('freshwater')
    for (let i = 0; i < 8; i++) s = buyFish(s, fresh[i].id, `n${i}`) as typeof s
    expect(shownCount(s, 'freshwater')).toBe(8)
  })
  it("stowFurniture refuses to take a tank away when shown fish would exceed the lowered cap ('cap-in-use')", () => {
    const ids = inZone('freshwater').slice(0, 7).map((x) => x.id)
    const raised = withTank({ ...rich(), fish: ids.map((id, i) => adult(`f${i}`, id, true)) }, 'prop_tank_mini_desk', 'freshwater', 'tank')
    expect(shownCount(raised, 'freshwater')).toBe(7)
    expect(code(() => stowFurniture(raised, 'tank'))).toBe('cap-in-use')
    const ok = setDisplayed(raised, 'f0', false)
    expect(stowFurniture(ok, 'tank').furnitureStock.prop_tank_mini_desk).toBe(1)
  })
  it('stowing a tank that nobody is using is fine, and other furniture never checks the cap', () => {
    const s = withTank(rich(), 'prop_tank_mini_desk', 'coral', 'tank')
    expect(stowFurniture(s, 'tank').furniture).toEqual([])
  })
  it('refuses a tank beyond MAX_TANK_MODULES', () => {
    expect(MAX_TANK_MODULES).toBe(8)
    let s = rich()
    for (let i = 0; i < MAX_TANK_MODULES; i++) s = withTank(s, 'prop_tank_mini_desk', 'freshwater')
    expect(code(() => withTank(s, 'prop_tank_mini_desk', 'freshwater'))).toBe('tank-limit')
    expect(s.furniture).toHaveLength(MAX_TANK_MODULES)
  })
  it('refuses a tank without a fish room, and moving a tank keeps its room', () => {
    const bought = buyFurniture(rich(), 'prop_tank_mini_desk')
    expect(code(() => placeFurniture(bought, 'prop_tank_mini_desk', { x: 1, z: 8, rot: 0 }, 'a', okCheck))).toBe('bad-zone')
    const s = withTank(rich(), 'prop_tank_mini_desk', 'deepsea', 'tank')
    const moved = moveFurniture(s, 'tank', { x: 3, z: 9, rot: 1 }, okCheck)
    expect((moved.furniture[0] as PlacedFurniture).zone).toBe('deepsea')
  })
})
