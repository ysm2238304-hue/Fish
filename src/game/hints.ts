import { SPECIES } from '../data/species'
import type { Zone } from '../data/types'
import type { SaveData } from '../storage/types'

/** The whole coins waiting on the fish of each tank (what a tap on every fish would collect). */
export function readyCoinsByZone(save: SaveData): Record<Zone, number> {
  const out: Record<Zone, number> = { freshwater: 0, coral: 0, deepsea: 0 }
  const zoneOf = new Map(SPECIES.map((s) => [s.id, s.zone]))
  for (const f of save.fish) {
    const zone = zoneOf.get(f.speciesId)
    if (zone) out[zone] += Math.floor(f.coinPool)
  }
  return out
}
