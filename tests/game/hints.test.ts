import { describe, it, expect } from 'vitest'
import { readyCoinsByZone } from '../../src/game/hints'
import { createFish } from '../../src/sim/fish'
import { sampleSave } from '../helpers'

const pooled = (id: string, speciesId: number, coinPool: number) => ({ ...createFish(id, speciesId, 'adult'), coinPool })

describe('readyCoinsByZone', () => {
  it('adds up the whole coins waiting in each tank', () => {
    const s = { ...sampleSave(), fish: [pooled('a', 1, 2.7), pooled('b', 2, 1.2), pooled('c', 36, 0.9), pooled('d', 71, 5)] }
    expect(readyCoinsByZone(s)).toEqual({ freshwater: 3, coral: 0, deepsea: 5 })
  })
  it('is zero everywhere with no fish, and ignores fish of unknown species', () => {
    expect(readyCoinsByZone({ ...sampleSave(), fish: [] })).toEqual({ freshwater: 0, coral: 0, deepsea: 0 })
    const s = { ...sampleSave(), fish: [pooled('x', 99999, 4)] }
    expect(readyCoinsByZone(s)).toEqual({ freshwater: 0, coral: 0, deepsea: 0 })
  })
})
