const DAY_MS = 86_400_000

/** Calendar day since the aquarium opened, counted from 1. */
export function calendarDay(openedAt: number, now: number): number {
  const elapsed = Math.max(0, now - openedAt)
  return Math.floor(elapsed / DAY_MS) + 1
}

export type DayPhase = 'day' | 'dusk' | 'night'

/** Lighting phase from the player's local clock. */
export function dayPhase(now: number): DayPhase {
  const h = new Date(now).getHours()
  if (h >= 6 && h <= 16) return 'day'
  if (h >= 17 && h <= 19) return 'dusk'
  return 'night'
}
