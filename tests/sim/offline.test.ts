import { describe, it, expect } from 'vitest'
import { createFish } from '../../src/sim/fish'
import { settleOffline } from '../../src/sim/offline'

const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = 1_800_000_000_000

describe('settleOffline', () => {
  it('after 90 days away the fish is alive, adult, empty and has a full 24h grace again', () => {
    const [f] = settleOffline([createFish('a', 1)], NOW - 90 * DAY, NOW)
    expect(f.stage).toBe('adult')
    expect(f.satiety).toBe(0)
    expect(f.sickUntil).toBe(NOW + DAY)
  })

  it('resets an expired sickness deadline to a fresh 24h grace for a hungry fish', () => {
    const hungry = { ...createFish('a', 1, 'adult'), satiety: 0, sickUntil: NOW - HOUR }
    const [f] = settleOffline([hungry], NOW - 60_000, NOW)
    expect(f.sickUntil).toBe(NOW + DAY)
  })

  it('leaves well-fed fish healthy', () => {
    const [f] = settleOffline([createFish('a', 1, 'adult')], NOW - HOUR, NOW)
    expect(f.satiety).toBeCloseTo(95, 5)
    expect(f.sickUntil).toBeNull()
  })

  it('does nothing when the device clock went backwards (savedAt in the future)', () => {
    const fish = [createFish('a', 1, 'adult'), createFish('b', 2)]
    expect(settleOffline(fish, NOW + 5 * DAY, NOW)).toEqual(fish)
  })

  it('never drops fish from the list', () => {
    const fish = [createFish('a', 1), createFish('b', 2), createFish('c', 3)]
    expect(settleOffline(fish, NOW - 400 * DAY, NOW)).toHaveLength(3)
  })
})

describe('settleOffline coin production', () => {
  it('uses the rate function for each fish', () => {
    const fish = [createFish('a', 1, 'adult'), createFish('b', 2, 'adult')]
    const out = settleOffline(fish, NOW, NOW + 3_600_000, (f) => (f.id === 'a' ? 8 / 3_600_000 : 0))
    expect(out[0].coinPool).toBeCloseTo(8, 6)
    expect(out[1].coinPool).toBe(0)
  })
})
