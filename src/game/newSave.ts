import { coinRateFor } from '../data/economy'
import { settleDirt } from '../sim/dirt'
import { createFish } from '../sim/fish'
import { settleOffline } from '../sim/offline'
import { graceAfterAbsence, retireOldFish } from './lifespan'
import { SAVE_VERSION, type SaveData, type SaveStore } from '../storage/types'

/** A new aquarium. The three starter fish are framework placeholders so the tank is not empty. */
export function createNewSave(now: number, playerName = '我的水族館'): SaveData {
  return {
    version: SAVE_VERSION,
    savedAt: now,
    openedAt: now,
    player: { name: playerName, coins: 100, hearts: 0, avatar: null },
    inventory: { food_basic: 5, potion: 1 },
    decor: [],
    dirt: { freshwater: 0, coral: 0, deepsea: 0 },
    memorial: [],
    fish: [1, 2, 3].map((n) => createFish(`f${n}`, n, 'adult')),
  }
}

/** Load the saved game and catch it up to now, or start a new one. A newer-version error is not swallowed. */
export async function loadOrCreate(store: SaveStore, now: number): Promise<SaveData> {
  const loaded = await store.load()
  if (!loaded) return createNewSave(now)
  const fish = graceAfterAbsence(loaded.fish, settleOffline(loaded.fish, loaded.savedAt, now, (f) => coinRateFor(f, loaded.dirt)))
  return retireOldFish({ ...loaded, savedAt: now, fish, dirt: settleDirt(loaded.dirt, now - loaded.savedAt) }, now)
}
