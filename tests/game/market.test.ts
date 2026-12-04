import { describe, expect, it } from 'vitest'
import { MARKET_UNLOCK } from '../../src/data/economy'
import { EconomyError } from '../../src/game/economy'
import { unlockMarket } from '../../src/game/market'
import { describeEconomyError } from '../../src/game/shopActions'
import { createNewSave } from '../../src/game/newSave'
import { parseSave } from '../../src/storage/migrate'
import { NOW, sampleSave } from '../helpers'

const ready = () => ({ ...sampleSave(), reputation: 60, player: { ...sampleSave().player, coins: 800 } })

describe('unlockMarket', () => {
  it('costs 800 coins and 3 stars', () => {
    expect(MARKET_UNLOCK).toEqual({ price: 800, stars: 3 })
  })
  it('spends the coins and opens the market', () => {
    const out = unlockMarket(ready())
    expect(out.market).toBe(true)
    expect(out.player.coins).toBe(0)
  })
  it('refuses below 3 stars, with too few coins, or when already open, and leaves the save as it was', () => {
    const lowStars = { ...ready(), reputation: 59 }
    const poor = { ...ready(), player: { ...ready().player, coins: 799 } }
    const open = { ...ready(), market: true }
    for (const [save, code] of [[lowStars, 'need-stars'], [poor, 'poor'], [open, 'market-open']] as const) {
      const before = JSON.stringify(save)
      expect(() => unlockMarket(save), code).toThrow(EconomyError)
      try {
        unlockMarket(save)
      } catch (e) {
        expect((e as EconomyError).code).toBe(code)
        expect(describeEconomyError(e)).not.toBe('發生錯誤，請再試一次')
      }
      expect(JSON.stringify(save)).toBe(before)
    }
  })
  it('checks the stars before the coins', () => {
    const broke = { ...sampleSave(), reputation: 0 }
    try {
      unlockMarket(broke)
    } catch (e) {
      expect((e as EconomyError).code).toBe('need-stars')
    }
  })
})

describe('the market in a save', () => {
  it('is closed in a new save and in an old save without the field', () => {
    expect(createNewSave(NOW).market).toBe(false)
    const raw = JSON.parse(JSON.stringify(sampleSave())) as Record<string, unknown>
    delete raw.market
    expect(parseSave(raw).market).toBe(false)
  })
  it('stays open once opened and ignores anything but true', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave())) as Record<string, unknown>
    raw.market = true
    expect(parseSave(raw).market).toBe(true)
    for (const bad of [1, 'true', null, {}, 0, false]) {
      raw.market = bad
      expect(parseSave(raw).market, String(bad)).toBe(false)
    }
  })
})
