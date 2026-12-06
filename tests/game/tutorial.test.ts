import { describe, expect, it } from 'vitest'
import { createNewSave } from '../../src/game/newSave'
import type { SaveData } from '../../src/storage/types'
import { collectCoins, feedFish } from '../../src/game/economy'
import { TUTORIAL_STEPS, advanceTutorial, prepareTutorialStep } from '../../src/game/tutorial'

const NOW = 1_700_000_000_000

describe('prepareTutorialStep', () => {
  it('step 5: starter fish are hungry enough to accept food', () => {
    const save = createNewSave(NOW)
    expect(save.fish.every((f) => f.satiety >= 95)).toBe(true) // the soft-lock this fixes
    const prepared = prepareTutorialStep(save, 5)
    const f = prepared.fish[0]
    expect(f.satiety).toBeLessThan(95)
    expect(() => feedFish(prepared, f.id, 'food_basic', NOW)).not.toThrow()
  })

  it('step 5: never raises satiety of an already hungry fish', () => {
    const save = createNewSave(NOW)
    const hungry = { ...save, fish: save.fish.map((f) => ({ ...f, satiety: 20 })) }
    expect(prepareTutorialStep(hungry, 5).fish.every((f) => f.satiety === 20)).toBe(true)
  })

  it('step 6: an adult fish has a whole coin waiting to be collected', () => {
    const save = createNewSave(NOW)
    const prepared = prepareTutorialStep(save, 6)
    const adult = prepared.fish.find((f) => f.stage === 'adult')!
    expect(adult.coinPool).toBeGreaterThanOrEqual(1)
    const before = prepared.player.coins
    expect(collectCoins(prepared, adult.id).player.coins).toBeGreaterThan(before)
  })

  it('step 6: keeps a bigger pool as it is', () => {
    const save = createNewSave(NOW)
    const rich = { ...save, fish: save.fish.map((f) => ({ ...f, coinPool: 40 })) }
    expect(prepareTutorialStep(rich, 6).fish.every((f) => f.coinPool === 40)).toBe(true)
  })

  it('other steps leave the save untouched', () => {
    const save = createNewSave(NOW)
    for (const step of [1, 2, 3, 4, 7]) expect(prepareTutorialStep(save, step)).toBe(save)
  })
})

describe('advanceTutorial', () => {
  it('pays the step reward and ends after the last step', () => {
    let save: SaveData = { ...createNewSave(NOW), tutorialStep: TUTORIAL_STEPS.length }
    const coins = save.player.coins
    save = advanceTutorial(save)
    expect(save.tutorialStep).toBe('done')
    expect(save.player.coins).toBe(coins + TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1].reward)
  })
})
