export const ZONES = ['freshwater', 'coral', 'deepsea'] as const
export const KINDS = ['original', 'bred', 'couple'] as const
export const ANIMS = ['swim', 'bottom', 'upright', 'jelly', 'glass_stick'] as const

export type Zone = (typeof ZONES)[number]
export type SpeciesKind = (typeof KINDS)[number]
export type AnimType = (typeof ANIMS)[number]

export interface Species {
  id: number
  zone: Zone
  kind: SpeciesKind
  zh: string
  en: string
  file: string
  anim: AnimType
}
