import { describe, it, expect } from 'vitest'
import { settleDirt } from '../../src/sim/dirt'

const HOUR = 3_600_000
const clean = { freshwater: 0, coral: 0, deepsea: 0 }

describe('settleDirt', () => {
  it('gets fully dirty after 12 hours and gradually before that', () => {
    expect(settleDirt(clean, 12 * HOUR).freshwater).toBe(100)
    expect(settleDirt(clean, 6 * HOUR).coral).toBeCloseTo(50, 5)
  })

  it('never goes above 100, however long the player was away', () => {
    expect(settleDirt({ ...clean, deepsea: 90 }, 1000 * HOUR).deepsea).toBe(100)
  })

  it('does not change with no time elapsed and does not modify its input', () => {
    const input = { freshwater: 20, coral: 0, deepsea: 0 }
    expect(settleDirt(input, 0)).toEqual(input)
    settleDirt(input, HOUR)
    expect(input.freshwater).toBe(20)
  })
})
