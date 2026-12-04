import { describe, expect, it } from 'vitest'
import { MAX_FURNITURE, furnitureById, type PlacedFurniture } from '../../src/data/furniture'
import { EconomyError } from '../../src/game/economy'
import { GROUND_PRICE } from '../../src/data/economy'
import { buyFurniture, charmOf, groundAt, moveFurniture, placeFurniture, setGround, stowFurniture, type PlaceCheck } from '../../src/game/furniture'
import { RETILE_CELLS } from '../../src/scenes/shop3d/plaza'
import { sampleSave } from '../helpers'

const rich = () => {
  const s = sampleSave()
  return { ...s, player: { ...s.player, coins: 1000 } }
}
const ok: PlaceCheck = () => 'ok'
const spot = { x: 2, z: 8, rot: 0 as const }
const codeOf = (fn: () => unknown) => {
  try {
    fn()
  } catch (e) {
    return (e as EconomyError).code
  }
  return undefined
}

describe('buyFurniture', () => {
  it('spends the price and adds one to the stock', () => {
    const out = buyFurniture(rich(), 'prop_bench')
    expect(out.player.coins).toBe(1000 - (furnitureById('prop_bench')?.price ?? 0))
    expect(out.furnitureStock).toEqual({ prop_bench: 1 })
    expect(buyFurniture(out, 'prop_bench').furnitureStock.prop_bench).toBe(2)
  })
  it('refuses when coins are short and leaves the save unchanged', () => {
    const save = { ...sampleSave(), player: { ...sampleSave().player, coins: 10 } }
    expect(codeOf(() => buyFurniture(save, 'prop_bench'))).toBe('poor')
    expect(save.furnitureStock).toEqual({})
  })
  it('refuses an item that is not in the catalogue', () => {
    expect(codeOf(() => buyFurniture(rich(), 'ghost'))).toBe('not-found')
  })
})

describe('placeFurniture', () => {
  const stocked = () => buyFurniture(rich(), 'prop_bench')
  it('needs stock, uses one, and records uid and spot', () => {
    expect(codeOf(() => placeFurniture(rich(), 'prop_bench', spot, 'u1', ok))).toBe('no-stock')
    const out = placeFurniture(stocked(), 'prop_bench', spot, 'u1', ok)
    expect(out.furnitureStock).toEqual({})
    expect(out.furniture).toEqual([{ uid: 'u1', itemId: 'prop_bench', ...spot }])
  })
  it("refuses past MAX_FURNITURE with 'furniture-limit'", () => {
    const full = Array.from({ length: MAX_FURNITURE }, (_, i): PlacedFurniture => ({ uid: `p${i}`, itemId: 'prop_bench', x: 0, z: 0, rot: 0 }))
    expect(codeOf(() => placeFurniture({ ...stocked(), furniture: full }, 'prop_bench', spot, 'u1', ok))).toBe('furniture-limit')
  })
  it("returns the check's refusal and changes nothing", () => {
    const save = stocked()
    expect(codeOf(() => placeFurniture(save, 'prop_bench', spot, 'u1', () => 'blocked'))).toBe('blocked')
    expect(codeOf(() => placeFurniture(save, 'prop_bench', spot, 'u1', () => 'bad-mount'))).toBe('bad-mount')
    expect(save.furnitureStock).toEqual({ prop_bench: 1 })
    expect(save.furniture).toEqual([])
  })
  it('hands the check the save and the candidate piece', () => {
    let seen: PlacedFurniture | undefined
    placeFurniture(stocked(), 'prop_bench', { ...spot, rot: 2 }, 'u9', (_s, c) => ((seen = c), 'ok'))
    expect(seen).toEqual({ uid: 'u9', itemId: 'prop_bench', x: 2, z: 8, rot: 2 })
  })
  it('refuses a uid that is already used', () => {
    const once = placeFurniture(buyFurniture(stocked(), 'prop_bench'), 'prop_bench', spot, 'u1', ok)
    expect(codeOf(() => placeFurniture(once, 'prop_bench', spot, 'u1', ok))).toBe('blocked')
  })
})

describe('moveFurniture, stowFurniture and charmOf', () => {
  const placed = () => placeFurniture(buyFurniture(rich(), 'prop_bench'), 'prop_bench', spot, 'u1', ok)
  it('moveFurniture changes only the spot', () => {
    const out = moveFurniture(placed(), 'u1', { x: 5, z: 9, rot: 3 }, ok)
    expect(out.furniture).toEqual([{ uid: 'u1', itemId: 'prop_bench', x: 5, z: 9, rot: 3 }])
    expect(out.furnitureStock).toEqual({})
    expect(out.player.coins).toBe(placed().player.coins)
  })
  it('moveFurniture asks the check without the piece itself standing in the way', () => {
    let others = -1
    moveFurniture(placed(), 'u1', spot, (s) => ((others = s.furniture.length), 'ok'))
    expect(others).toBe(0)
  })
  it('moveFurniture refuses an unknown uid or a refused spot and changes nothing', () => {
    const save = placed()
    expect(codeOf(() => moveFurniture(save, 'nope', spot, ok))).toBe('not-found')
    expect(codeOf(() => moveFurniture(save, 'u1', spot, () => 'blocked'))).toBe('blocked')
    expect(save.furniture[0].x).toBe(2)
  })
  it('stowFurniture puts it back into stock', () => {
    const out = stowFurniture(placed(), 'u1')
    expect(out.furniture).toEqual([])
    expect(out.furnitureStock).toEqual({ prop_bench: 1 })
    expect(codeOf(() => stowFurniture(out, 'u1'))).toBe('not-found')
  })
  it('charmOf sums the charm of placed items only', () => {
    expect(charmOf(rich())).toBe(0)
    const bought = buyFurniture(buyFurniture(rich(), 'prop_bench'), 'prop_fountain_small')
    expect(charmOf(bought)).toBe(0)
    const out = placeFurniture(placeFurniture(bought, 'prop_bench', spot, 'a', ok), 'prop_fountain_small', { x: 4, z: 8, rot: 0 }, 'b', ok)
    expect(charmOf(out)).toBe(2 + 4)
  })
})

describe('a re-tiled café cell', () => {
  it('keeps the player\'s tile over the new default, and untouched cells show the default', () => {
    const cell = { x: 12, z: 6 }
    expect(groundAt(rich(), cell)).toBe('wave')
    const out = setGround(rich(), cell, 'grass')
    expect(groundAt(out, cell)).toBe('grass')
    expect(groundAt(out, { x: 12, z: 12 })).toBe('wave')
  })
})

describe('setGround', () => {
  const cell = { x: 0, z: 12 } // the compass in the middle of the plaza
  it('charges 150 and swaps the tile', () => {
    expect(GROUND_PRICE).toBe(150)
    expect(groundAt(rich(), cell)).toBe('compass')
    const out = setGround(rich(), cell, 'grass')
    expect(out.player.coins).toBe(1000 - 150)
    expect(groundAt(out, cell)).toBe('grass')
    expect(groundAt(out, { x: 0, z: 6 })).toBe('lobby') // the neighbours are untouched
  })
  it('refuses a cell outside the plaza, and the coast', () => {
    expect(codeOf(() => setGround(rich(), { x: 0, z: 0 }, 'grass'))).toBe('not-found')
    expect(codeOf(() => setGround(rich(), { x: 18, z: 6 }, 'grass'))).toBe('not-found')
  })
  it('refuses a ground that cannot be laid on land and when coins are short', () => {
    expect(codeOf(() => setGround(rich(), cell, 'waterfront'))).toBe('not-found')
    const poor = { ...sampleSave(), player: { ...sampleSave().player, coins: 149 } }
    expect(codeOf(() => setGround(poor, cell, 'grass'))).toBe('poor')
  })
  it('is free and a no-op to the same ground', () => {
    const save = rich()
    expect(setGround(save, cell, 'compass')).toBe(save)
    const changed = setGround(save, cell, 'wood')
    const back = setGround(changed, cell, 'wood')
    expect(back).toBe(changed)
  })
  it('puts a cell back to its original tile for the price of a re-tile and forgets the override', () => {
    const swapped = setGround(rich(), cell, 'wood')
    const back = setGround(swapped, cell, 'compass')
    expect(groundAt(back, cell)).toBe('compass')
    expect(back.ground).toEqual({})
    expect(back.player.coins).toBe(1000 - 300)
  })
  it('knows every re-tilable cell', () => {
    for (const c of RETILE_CELLS) expect(groundAt(rich(), c)).toBe(c.ground)
  })
})
