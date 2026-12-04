import { describe, expect, it } from 'vitest'
import { TUNNEL } from '../../src/data/furniture'
import { EconomyError } from '../../src/game/economy'
import { buyTunnel } from '../../src/game/market'
import { displayCap, tankSlots } from '../../src/game/tanks'
import { tunnelNote } from '../../src/scenes/shop3d/hall'
import { parseSave } from '../../src/storage/migrate'
import { sampleSave } from '../helpers'

const ready = () => ({ ...sampleSave(), reputation: 130, player: { ...sampleSave().player, coins: 1500 } })
const codeOf = (fn: () => unknown) => {
  try {
    fn()
  } catch (e) {
    return (e as EconomyError).code
  }
  return undefined
}

describe('buyTunnel', () => {
  it('costs 1500 coins and 4 stars and adds 4 places', () => {
    expect(TUNNEL).toEqual({ price: 1500, stars: 4, capacity: 4 })
  })
  it('spends the coins and gives the tunnel a fish room', () => {
    const out = buyTunnel(ready(), 'coral')
    expect(out.tunnel).toBe('coral')
    expect(out.player.coins).toBe(0)
  })
  it('needs 4 stars and 1500 coins and leaves the save as it was when refused', () => {
    const lowStars = { ...ready(), reputation: 129 }
    const poor = { ...ready(), player: { ...ready().player, coins: 1499 } }
    expect(codeOf(() => buyTunnel(lowStars, 'coral'))).toBe('locked')
    expect(codeOf(() => buyTunnel(poor, 'coral'))).toBe('poor')
    expect(lowStars.tunnel).toBeNull()
    expect(poor.player.coins).toBe(1499)
  })
  it('can only be bought once', () => {
    const once = buyTunnel(ready(), 'coral')
    const again = { ...once, player: { ...once.player, coins: 1500 } }
    expect(codeOf(() => buyTunnel(again, 'deepsea'))).toBe('owned')
    expect(again.tunnel).toBe('coral')
  })
  it('refuses an unknown fish room', () => {
    expect(codeOf(() => buyTunnel(ready(), 'moon' as never))).toBe('not-found')
  })
})

describe('the tunnel as a tank slot', () => {
  it('is in tankSlots with capacity 4 after purchase, and not before', () => {
    expect(tankSlots(ready())).toEqual([])
    const out = buyTunnel(ready(), 'deepsea')
    expect(tankSlots(out)).toEqual([{ uid: 'tunnel', zone: 'deepsea', capacity: 4 }])
    expect(displayCap(out, 'deepsea')).toBe(3 + 4)
    expect(displayCap(out, 'freshwater')).toBe(6)
  })
})

describe('tunnel in a save', () => {
  it('is null for an old save and kept only when it is a known zone', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    delete raw.tunnel
    expect(parseSave(raw).tunnel).toBeNull()
    raw.tunnel = 'coral'
    expect(parseSave(raw).tunnel).toBe('coral')
    raw.tunnel = 'moon'
    expect(parseSave(raw).tunnel).toBeNull()
    raw.tunnel = 7
    expect(parseSave(raw).tunnel).toBeNull()
  })
})

describe('the tunnel sign', () => {
  it('says how to open it before purchase, and which fish live there after', () => {
    expect(tunnelNote(null)).toContain('★4')
    expect(tunnelNote(null)).toContain('1500')
    expect(tunnelNote('coral')).toContain('珊瑚')
    expect(tunnelNote('deepsea')).toContain('深海')
  })
})
