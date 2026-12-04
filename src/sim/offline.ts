import { tickFish, type FishState } from './fish'

/**
 * Catch fish up after the player was away. Growth and hunger run in full,
 * but nothing dies: a starving fish is just sick, with a fresh recovery timer starting now.
 */
export function settleOffline(
  fish: FishState[],
  savedAt: number,
  now: number,
  rateOf: (f: FishState) => number = () => 0,
): FishState[] {
  const elapsed = Math.max(0, now - savedAt)
  return fish.map((f) => tickFish(f, elapsed, now, rateOf(f)))
}
