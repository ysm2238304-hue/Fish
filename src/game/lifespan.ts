import { SIM_CONFIG } from '../sim/config'
import type { FishState } from '../sim/fish'
import type { SaveData } from '../storage/types'

/** The last day a fish gets when its time runs out while the player is away. */
export const GRACE_MS = 86_400_000

/**
 * Nothing dies while the player is away: a fish whose lifespan ran out during the absence is
 * given one more day (counted from when the player is back) before it leaves as a pearl.
 */
export function graceAfterAbsence(before: readonly FishState[], after: FishState[]): FishState[] {
  const wasAge = new Map(before.map((f) => [f.id, f.ageMs]))
  return after.map((f) => {
    const was = wasAge.get(f.id)
    const spared = SIM_CONFIG.lifespanMs - GRACE_MS
    return was !== undefined && was < SIM_CONFIG.lifespanMs && f.ageMs >= SIM_CONFIG.lifespanMs ? { ...f, ageMs: spared } : f
  })
}

/**
 * Fish that have lived their whole life leave the tank and become a pearl in the memorial book.
 * Returns the very same save when nobody is old enough.
 */
export function retireOldFish(save: SaveData, now: number): SaveData {
  const gone = save.fish.filter((f) => f.stage !== 'egg' && f.ageMs >= SIM_CONFIG.lifespanMs)
  if (gone.length === 0) return save
  const pearls = gone.map((f) => ({ fishId: f.id, speciesId: f.speciesId, diedAt: now, livedMs: f.ageMs }))
  return { ...save, fish: save.fish.filter((f) => !gone.includes(f)), memorial: [...save.memorial, ...pearls] }
}

/** Whole days a fish lived, at least 1 for the book. */
export function livedDays(livedMs: number): number {
  return Math.max(1, Math.floor(livedMs / 86_400_000))
}
