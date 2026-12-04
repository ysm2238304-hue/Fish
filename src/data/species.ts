import raw from './species.json'
import { validateSpecies } from './validate'
import type { Species, Zone } from './types'

export { validateSpecies }
export type { Species, Zone, SpeciesKind, AnimType } from './types'

export const SPECIES: readonly Species[] = validateSpecies(raw)

export function getSpecies(id: number): Species {
  const s = SPECIES.find((x) => x.id === id)
  if (!s) throw new Error(`Unknown species id: ${id}`)
  return s
}

export function speciesByZone(zone: Zone): Species[] {
  return SPECIES.filter((s) => s.zone === zone)
}

export function spriteUrl(s: Species): string {
  return `${import.meta.env.BASE_URL}assets/fish/${s.file}`
}
