import { describe, it, expect } from 'vitest'
import { createFish, tickFish, feed, stageProgress } from '../../src/sim/fish'

const MIN = 60_000
const HOUR = 3_600_000
const NOW = 1_800_000_000_000

describe('createFish', () => {
  it('starts as a full, content egg by default', () => {
    expect(createFish('a', 3)).toEqual({
      id: 'a', speciesId: 3, stage: 'egg', stageElapsedMs: 0, ageMs: 0, satiety: 100, intimacy: 0, sickUntil: null, coinPool: 0,
    })
  })
})

describe('tickFish growth', () => {
  it('keeps an egg an egg before 5 minutes and hatches it into fry at 5 minutes', () => {
    const early = tickFish(createFish('a', 1), 4 * MIN, NOW)
    expect(early.stage).toBe('egg')
    expect(early.stageElapsedMs).toBe(4 * MIN)
    const hatched = tickFish(createFish('a', 1), 5 * MIN, NOW)
    expect(hatched.stage).toBe('fry')
    expect(hatched.stageElapsedMs).toBe(0)
  })

  it('carries leftover time across several stages: egg to adult in 50 minutes', () => {
    const f = tickFish(createFish('a', 1), 50 * MIN, NOW)
    expect(f.stage).toBe('adult')
    expect(f.stageElapsedMs).toBe(0)
    expect(f.ageMs).toBe(50 * MIN)
  })

  it('carries a partial stage: 22 minutes is juvenile with 2 minutes elapsed', () => {
    const f = tickFish(createFish('a', 1), 22 * MIN, NOW)
    expect(f.stage).toBe('juvenile')
    expect(f.stageElapsedMs).toBe(2 * MIN)
  })

  it('treats negative elapsed time as zero and never mutates its input', () => {
    const input = Object.freeze(createFish('a', 1, 'fry'))
    expect(tickFish(input, -5 * MIN, NOW)).toEqual(input)
    expect(() => tickFish(input, 10 * MIN, NOW)).not.toThrow()
    expect(input.stageElapsedMs).toBe(0)
  })
})

describe('tickFish hunger', () => {
  it('drains satiety from 100 to 50 in 10 hours and to 0 in 20 hours', () => {
    const half = tickFish(createFish('a', 1, 'adult'), 10 * HOUR, NOW)
    expect(half.satiety).toBeCloseTo(50, 5)
    expect(half.sickUntil).toBeNull()
    const empty = tickFish(createFish('a', 1, 'adult'), 20 * HOUR, NOW)
    expect(empty.satiety).toBe(0)
    expect(empty.sickUntil).toBe(NOW + 24 * HOUR)
  })

  it('does not drain an egg while it is still an egg', () => {
    expect(tickFish(createFish('a', 1), 4 * MIN, NOW).satiety).toBe(100)
  })

  it('starts draining only after hatching', () => {
    const f = tickFish(createFish('a', 1), 5 * MIN + 10 * HOUR, NOW)
    expect(f.satiety).toBeCloseTo(50, 5)
  })

  it('keeps an existing sickness deadline instead of extending it', () => {
    const f = { ...createFish('a', 1, 'adult'), satiety: 0, sickUntil: NOW + HOUR }
    expect(tickFish(f, 5 * MIN, NOW).sickUntil).toBe(NOW + HOUR)
  })
})

describe('feed', () => {
  it('adds 40 satiety by default, caps at 100 and clears sickness', () => {
    const hungry = { ...createFish('a', 1, 'adult'), satiety: 30, sickUntil: NOW }
    const fed = feed(hungry)
    expect(fed.satiety).toBe(70)
    expect(fed.sickUntil).toBeNull()
    expect(feed(createFish('a', 1, 'adult')).satiety).toBe(100)
    expect(feed({ ...hungry, satiety: 0 }, 15).satiety).toBe(15)
  })
})

describe('stageProgress', () => {
  it('is 0 at the start of a stage, 0.5 halfway, and 1 for adults', () => {
    expect(stageProgress(createFish('a', 1, 'fry'))).toBe(0)
    expect(stageProgress({ ...createFish('a', 1, 'fry'), stageElapsedMs: 7.5 * MIN })).toBe(0.5)
    expect(stageProgress(createFish('a', 1, 'adult'))).toBe(1)
  })
})
