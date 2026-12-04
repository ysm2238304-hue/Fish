import { describe, it, expect } from 'vitest'
import { calendarDay, dayPhase } from '../../src/sim/time'

const DAY = 86_400_000

describe('calendarDay', () => {
  const t0 = new Date(2026, 0, 1, 9).getTime()

  it('is day 1 on opening and day 2 exactly one day later', () => {
    expect(calendarDay(t0, t0)).toBe(1)
    expect(calendarDay(t0, t0 + DAY - 1)).toBe(1)
    expect(calendarDay(t0, t0 + DAY)).toBe(2)
  })

  it('treats a clock earlier than the opening time as day 1', () => {
    expect(calendarDay(t0, t0 - 5 * DAY)).toBe(1)
  })
})

describe('dayPhase', () => {
  const at = (h: number) => new Date(2026, 0, 1, h).getTime()

  it('is day from 06:00 to 16:59, dusk from 17:00 to 19:59, night otherwise', () => {
    expect(dayPhase(at(6))).toBe('day')
    expect(dayPhase(at(12))).toBe('day')
    expect(dayPhase(at(16))).toBe('day')
    expect(dayPhase(at(17))).toBe('dusk')
    expect(dayPhase(at(19))).toBe('dusk')
    expect(dayPhase(at(20))).toBe('night')
    expect(dayPhase(at(23))).toBe('night')
    expect(dayPhase(at(5))).toBe('night')
  })
})
