import { SIM_CONFIG } from './config'
import { tickFish, type FishState } from './fish'

/**
 * Catch fish up after the player was away. Growth and hunger run in full,
 * but nothing dies: a starving fish gets a fresh grace period starting now.
 */
export function settleOffline(
  fish: FishState[],
  savedAt: number,
  now: number,
  rateOf: (f: FishState) => number = () => 0,
): FishState[] {
  const elapsed = Math.max(0, now - savedAt)
  return fish.map((f) => {
    const t = tickFish(f, elapsed, now, rateOf(f))
    if (t.satiety === 0) {
      return { ...t, sickUntil: Math.max(t.sickUntil ?? 0, now + SIM_CONFIG.sickGraceMs) }
    }
    return t
  })
}
