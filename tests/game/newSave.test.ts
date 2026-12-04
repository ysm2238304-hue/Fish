import { describe, it, expect } from 'vitest'
import { createNewSave } from '../../src/game/newSave'
import { NOW } from '../helpers'

describe('createNewSave', () => {
  it('starts a fresh aquarium with 100 coins and two adult starter fish in every tank', () => {
    const s = createNewSave(NOW)
    expect(s).toMatchObject({
      version: 1,
      savedAt: NOW,
      openedAt: NOW,
      player: { name: '我的水族館', coins: 100, hearts: 0, avatar: null },
    })
    expect(s.fish.map((f) => [f.id, f.speciesId, f.stage])).toEqual([
      ['f1', 1, 'adult'],
      ['f2', 2, 'adult'],
      ['f3', 36, 'adult'],
      ['f4', 41, 'adult'],
      ['f5', 71, 'adult'],
      ['f6', 72, 'adult'],
    ])
  })

  it('starts with five basic foods, one potion, no decor and clean tanks', () => {
    const s = createNewSave(NOW)
    expect(s.inventory).toEqual({ food_basic: 5, potion: 1 })
    expect(s.decor).toEqual([])
    expect(s.dirt).toEqual({ freshwater: 0, coral: 0, deepsea: 0 })
  })

  it('has no avatar yet, so the player is asked to create a character', () => {
    expect(createNewSave(NOW).player.avatar).toBeNull()
  })

  it('uses the given aquarium name', () => {
    expect(createNewSave(NOW, '小魚館').player.name).toBe('小魚館')
  })
})
