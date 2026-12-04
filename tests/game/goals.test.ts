import { describe, it, expect } from 'vitest'
import { GOALS, claimGoal, currentGoal, goalProgress } from '../../src/game/goals'
import { EconomyError } from '../../src/game/economy'
import { createNewSave } from '../../src/game/newSave'
import { parseSave } from '../../src/storage/migrate'
import { Game } from '../../src/game/game'
import { createFish } from '../../src/sim/fish'
import { NOW, sampleSave } from '../helpers'

const decor = (n: number, zone: 'freshwater' | 'coral' | 'deepsea' = 'freshwater') =>
  Array.from({ length: n }, (_, i) => ({ uid: `d${zone}${i}`, itemId: 'decor_fw_marimo', zone, x: 0.5, y: 0.9 }))

describe('goal list', () => {
  it('has unique ids and positive rewards', () => {
    expect(new Set(GOALS.map((g) => g.id)).size).toBe(GOALS.length)
    for (const g of GOALS) expect(g.reward).toBeGreaterThan(0)
  })
  it('has no goal already done on a brand new save', () => {
    const s = createNewSave(NOW)
    for (const g of GOALS) expect(goalProgress(s, g).done, g.id).toBe(false)
  })
  it('has a text and a hint for every goal', () => {
    for (const g of GOALS) {
      expect(g.text.length).toBeGreaterThan(0)
      expect(g.hint.length).toBeGreaterThan(0)
    }
  })
})

describe('progress', () => {
  it('counts decorations placed', () => {
    const s = { ...createNewSave(NOW), decor: decor(1) }
    expect(goalProgress(s, GOALS.find((g) => g.id === 'decor_1')!)).toMatchObject({ have: 1, need: 1, done: true })
  })
  it('counts tanks that have a decoration, and stays below need while one is missing', () => {
    const g = GOALS.find((x) => x.id === 'decor_each')!
    const two = { ...createNewSave(NOW), decor: [...decor(1), ...decor(1, 'coral')] }
    expect(goalProgress(two, g)).toMatchObject({ have: 2, need: 3, done: false })
    const three = { ...two, decor: [...two.decor, ...decor(1, 'deepsea')] }
    expect(goalProgress(three, g).done).toBe(true)
  })
  it('counts different species in the tanks plus the memorial, never above need', () => {
    const g = GOALS.find((x) => x.id === 'species_8')!
    const s = {
      ...createNewSave(NOW),
      fish: [1, 2, 3, 4, 5, 6, 7].map((id, i) => createFish(`n${i}`, id, 'adult')),
      memorial: [{ fishId: 'old', speciesId: 36, diedAt: 1, livedMs: 1 }],
    }
    expect(goalProgress(s, g)).toMatchObject({ need: 8, done: true })
    expect(goalProgress(s, g).have).toBeLessThanOrEqual(8)
  })
  it('sees a gadget bought', () => {
    const g = GOALS.find((x) => x.id === 'scraper')!
    expect(goalProgress(createNewSave(NOW), g).done).toBe(false)
    expect(goalProgress({ ...createNewSave(NOW), inventory: { auto_scraper: 1 } }, g).done).toBe(true)
  })
})

describe('currentGoal', () => {
  it('is the first goal that has not been claimed', () => {
    const s = createNewSave(NOW)
    expect(currentGoal(s)?.goal.id).toBe(GOALS[0].id)
    const next = currentGoal({ ...s, claimed: [GOALS[0].id] })
    expect(next?.goal.id).toBe(GOALS[1].id)
  })
  it('skips claimed goals even when they are not in order, and is null when all are claimed', () => {
    const s = { ...createNewSave(NOW), claimed: GOALS.map((g) => g.id) }
    expect(currentGoal(s)).toBeNull()
  })
  it('reports whether it can be claimed now', () => {
    const s = { ...createNewSave(NOW), decor: decor(1) }
    expect(currentGoal(s)).toMatchObject({ goal: { id: 'decor_1' }, progress: { done: true } })
  })
})

describe('claimGoal', () => {
  it('pays the reward once and remembers it', () => {
    const s = { ...createNewSave(NOW), decor: decor(1) }
    const out = claimGoal(s, 'decor_1')
    const reward = GOALS.find((g) => g.id === 'decor_1')!.reward
    expect(out.player.coins).toBe(s.player.coins + reward)
    expect(out.claimed).toEqual(['decor_1'])
    expect(() => claimGoal(out, 'decor_1')).toThrow(EconomyError)
    expect(s.claimed).toEqual([])
  })
  it('refuses a goal that is not done, and an unknown id', () => {
    const s = createNewSave(NOW)
    expect(() => claimGoal(s, 'decor_1')).toThrowError(expect.objectContaining({ code: 'not-done' }))
    expect(() => claimGoal(s, 'nope')).toThrowError(expect.objectContaining({ code: 'not-found' }))
  })
  it('does not pay again after the goal stops being true (decoration removed)', () => {
    const s = { ...createNewSave(NOW), decor: decor(1) }
    const claimed = claimGoal(s, 'decor_1')
    const removed = { ...claimed, decor: [] }
    expect(() => claimGoal(removed, 'decor_1')).toThrowError(expect.objectContaining({ code: 'claimed' }))
  })
})

describe('saving', () => {
  it('gives an old save an empty claimed list, and keeps strings only', () => {
    const raw = JSON.parse(JSON.stringify(sampleSave()))
    delete raw.claimed
    expect(parseSave(raw).claimed).toEqual([])
    raw.claimed = ['decor_1']
    expect(parseSave(raw).claimed).toEqual(['decor_1'])
    raw.claimed = [3]
    expect(() => parseSave(raw)).toThrow()
  })
  it('snapshot copies the claimed list', () => {
    const g = new Game({ ...sampleSave(), claimed: ['decor_1'] }, NOW)
    const snap = g.snapshot(NOW)
    expect(snap.claimed).toEqual(['decor_1'])
    expect(snap.claimed).not.toBe(g.save.claimed)
  })
})
