/** How many walking pictures a character may have (the second foot forward and back, drawn once, mirrored by facing). */
export const WALK_FRAMES = 2
/** Metres walked per frame change; with the walking bounce this reads as steps. */
export const STEP_METRES = 0.25

export interface CharFiles {
  /** Standing still. */
  idle: string
  /** Walking, in order. Every picture faces right; the engine mirrors it for the other way. */
  walk: string[]
}

/**
 * Where a character's full-body pictures live (under public/assets): `chars/<key>/idle.webp`,
 * `walk_1.webp`, `walk_2.webp`. Any of them may be missing; the hall then falls back.
 */
export function charFiles(key: string): CharFiles {
  return {
    idle: `chars/${key}/idle.webp`,
    walk: Array.from({ length: WALK_FRAMES }, (_, i) => `chars/${key}/walk_${i + 1}.webp`),
  }
}

/** The single portrait picture used before full-body ones exist. */
export function legacyFile(key: string): string {
  return `${key}.webp`
}

/** Which walking frame to show after walking this many metres. */
export function walkFrame(walkedMetres: number, frames: number): number {
  if (frames <= 1 || !(walkedMetres > 0)) return 0
  return Math.floor(walkedMetres / STEP_METRES) % frames
}
