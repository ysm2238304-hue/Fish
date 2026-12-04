import { SIM_CONFIG } from '../sim/config'
import type { FishState } from '../sim/fish'
import { SPECIES } from './species'
import type { Species, Zone } from './types'

const HOUR = 3_600_000
const COINS_PER_HOUR = { original: 8, bred: 20, couple: 30 } as const

/** How many fish of each tank the hall shows with no tank module placed (six in a big tank, one per jellyfish tube); see displayCap. */
export const BASE_DISPLAY_CAP: Record<Zone, number> = { freshwater: 6, coral: 6, deepsea: 3 }
/** The east market opens (the fences come down) for this price once the hall has this many stars. */
export const MARKET_UNLOCK = { price: 800, stars: 3 } as const
/** A fish on display in its own habitat earns this much more. */
export const DISPLAY_BONUS = 1.25

/** Coins per millisecond one adult fish earns in a tank with the given dirt level. */
export function coinRatePerMs(speciesId: number, dirtLevel: number): number {
  const species = SPECIES.find((s) => s.id === speciesId)
  if (!species) return 0
  const slow = dirtLevel >= SIM_CONFIG.dirtSlowThreshold ? 0.5 : 1
  return (COINS_PER_HOUR[species.kind] / HOUR) * slow
}

/** The rate for a specific fish, looking up the dirt of the tank it lives in. */
export function coinRateFor(fish: FishState, dirt: Record<Zone, number>): number {
  if (fish.sickUntil !== null) return 0 // a sick fish earns nothing until it is better
  const species = SPECIES.find((s) => s.id === fish.speciesId)
  return coinRatePerMs(fish.speciesId, species ? dirt[species.zone] : 0) * (fish.shown ? DISPLAY_BONUS : 1)
}

const FISH_PRICE = { original: 40, bred: 120 } as const

/** What a fish costs in the shop, or null when it cannot be bought (couple fish come only from pairing). */
export function fishPrice(species: Species): number | null {
  return species.kind === 'couple' ? null : FISH_PRICE[species.kind]
}

/** What the shop pays when the player sells this fish. */
export function sellPrice(species: Species): number {
  return species.kind === 'couple' ? 100 : FISH_PRICE[species.kind] / 2
}

/** What laying a new tile on one 6 m cell of the plaza costs. */
export const GROUND_PRICE = 150
