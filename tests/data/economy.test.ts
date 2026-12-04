import { describe, it, expect } from 'vitest'
import { coinRatePerMs, coinRateFor, fishPrice, sellPrice } from '../../src/data/economy'
import { SPECIES } from '../../src/data/species'
import { createFish } from '../../src/sim/fish'

const HOUR = 3_600_000
const idOf = (kind: string) => SPECIES.find((s) => s.kind === kind)!.id

describe('coin rates', () => {
  it('pays 8, 20 and 30 coins an hour for original, bred and couple fish', () => {
    expect(coinRatePerMs(idOf('original'), 0) * HOUR).toBeCloseTo(8, 6)
    expect(coinRatePerMs(idOf('bred'), 0) * HOUR).toBeCloseTo(20, 6)
    expect(coinRatePerMs(idOf('couple'), 0) * HOUR).toBeCloseTo(30, 6)
  })

  it('halves when the tank is at least 70 dirty, not before', () => {
    const id = idOf('original')
    expect(coinRatePerMs(id, 69.9) * HOUR).toBeCloseTo(8, 6)
    expect(coinRatePerMs(id, 70) * HOUR).toBeCloseTo(4, 6)
  })

  it('pays nothing for an unknown species instead of throwing', () => {
    expect(coinRatePerMs(99999, 0)).toBe(0)
    expect(coinRateFor(createFish('x', 99999, 'adult'), { freshwater: 0, coral: 0, deepsea: 0 })).toBe(0)
  })

  it('pays nothing while the fish is sick', () => {
    const sick = { ...createFish('s', idOf('original'), 'adult'), sickUntil: 123 }
    expect(coinRateFor(sick, { freshwater: 0, coral: 0, deepsea: 0 })).toBe(0)
  })

  it('looks up the dirt of the fish\'s own tank', () => {
    const coral = SPECIES.find((s) => s.zone === 'coral' && s.kind === 'original')!
    const fish = createFish('c', coral.id, 'adult')
    const rate = coinRateFor(fish, { freshwater: 0, coral: 80, deepsea: 0 })
    expect(rate * HOUR).toBeCloseTo(4, 6)
  })
})

describe('fish prices', () => {
  const byKind = (kind: string) => SPECIES.find((s) => s.kind === kind)!

  it('sells original fish for 40 and bred for 120, and never sells couple fish', () => {
    expect(fishPrice(byKind('original'))).toBe(40)
    expect(fishPrice(byKind('bred'))).toBe(120)
    expect(fishPrice(byKind('couple'))).toBeNull()
  })

  it('buys back at half price, but couple fish for 100', () => {
    expect(sellPrice(byKind('original'))).toBe(20)
    expect(sellPrice(byKind('bred'))).toBe(60)
    expect(sellPrice(byKind('couple'))).toBe(100)
  })
})
