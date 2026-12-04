import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { DECOR, FOODS, MEDICINES, getItem, isDecor, isFood, isMedicine, MAX_DECOR_PER_ZONE } from '../../src/data/items'
import { assetUrl } from '../../src/data/assets'

describe('item catalog', () => {
  it('has unique ids', () => {
    const ids = [...FOODS, ...MEDICINES, ...DECOR].map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has 24 decorations, eight per zone', () => {
    expect(DECOR).toHaveLength(24)
    for (const zone of ['freshwater', 'coral', 'deepsea']) {
      expect(DECOR.filter((d) => d.zone === zone)).toHaveLength(8)
    }
  })

  it('points every item at an image that exists', () => {
    for (const d of DECOR) expect(existsSync(`public/assets/${d.file}`), d.file).toBe(true)
    for (const f of [...FOODS, ...MEDICINES]) expect(existsSync(`public/assets/${f.icon}`), f.icon).toBe(true)
  })

  it('prices foods and decor as designed', () => {
    expect(getItem('food_basic')).toMatchObject({ price: 5, satiety: 40, zh: '普通飼料' })
    expect(getItem('food_shrimp')).toMatchObject({ price: 15, satiety: 80 })
    expect(DECOR.every((d) => d.price === 30)).toBe(true)
    expect(MAX_DECOR_PER_ZONE).toBe(12)
  })

  it('looks items up by id and tells foods from decor', () => {
    const marimo = getItem('decor_fw_marimo')!
    expect(marimo).toMatchObject({ zh: '綠球藻', zone: 'freshwater', file: 'decor_fw_marimo.webp' })
    expect(isDecor(marimo)).toBe(true)
    expect(isFood(marimo)).toBe(false)
    expect(isFood(getItem('food_basic')!)).toBe(true)
    expect(getItem('nope')).toBeUndefined()
  })

  it('builds asset urls under the app base path', () => {
    expect(assetUrl('icon_coin.webp')).toMatch(/assets\/icon_coin\.webp$/)
  })

  it('has a 20-coin first-aid potion that is neither food nor decor', () => {
    const potion = getItem('potion')!
    expect(potion).toMatchObject({ zh: '急救藥水', price: 20, icon: 'icon_tool_potion.webp' })
    expect(isMedicine(potion)).toBe(true)
    expect(isFood(potion)).toBe(false)
    expect(isDecor(potion)).toBe(false)
  })
})
