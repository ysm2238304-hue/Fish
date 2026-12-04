import { tickFish } from '../sim/fish'
import type { SaveData } from '../storage/types'

/** The live game: owns the current save and moves the simulation forward. */
export class Game {
  private current: SaveData
  private lastTickAt: number

  constructor(save: SaveData, now: number) {
    this.current = save
    this.lastTickAt = now
  }

  get save(): SaveData {
    return this.current
  }

  tick(now: number): void {
    const elapsed = Math.max(0, now - this.lastTickAt)
    if (elapsed === 0) return
    this.current = { ...this.current, fish: this.current.fish.map((f) => tickFish(f, elapsed, now)) }
    this.lastTickAt = now
  }

  snapshot(now: number): SaveData {
    return {
      ...this.current,
      savedAt: now,
      player: { ...this.current.player },
      fish: this.current.fish.map((f) => ({ ...f })),
    }
  }
}
