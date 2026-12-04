import { SIM_CONFIG } from '../sim/config'
import type { FishState } from '../sim/fish'
import { SPECIES } from './species'
import type { Zone } from './types'

const HOUR = 3_600_000
const COINS_PER_HOUR = { original: 8, bred: 20, couple: 30 } as const

/** Coins per millisecond one adult fish earns in a tank with the given dirt level. */
export function coinRatePerMs(speciesId: number, dirtLevel: number): number {
  const species = SPECIES.find((s) => s.id === speciesId)
  if (!species) return 0
  const slow = dirtLevel >= SIM_CONFIG.dirtSlowThreshold ? 0.5 : 1
  return (COINS_PER_HOUR[species.kind] / HOUR) * slow
}

/** The rate for a specific fish, looking up the dirt of the tank it lives in. */
export function coinRateFor(fish: FishState, dirt: Record<Zone, number>): number {
  const species = SPECIES.find((s) => s.id === fish.speciesId)
  return coinRatePerMs(fish.speciesId, species ? dirt[species.zone] : 0)
}
