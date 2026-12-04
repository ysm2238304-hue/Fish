import { coinRateFor } from '../data/economy'
import { autoCollect, autoFeed, autoScrape } from './economy'
import { retireOldFish } from './lifespan'
import { settleDirt } from '../sim/dirt'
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
    const { dirt } = this.current
    this.current = {
      ...this.current,
      fish: this.current.fish.map((f) => tickFish(f, elapsed, now, coinRateFor(f, dirt))),
      dirt: settleDirt(dirt, elapsed),
    }
    this.current = retireOldFish(autoCollect(autoFeed(autoScrape(this.current))), now)
    this.lastTickAt = now
  }

  /** Replace the save with the result of a pure update. If the update throws, nothing changes. */
  apply(update: (save: SaveData) => SaveData): void {
    this.current = update(this.current)
  }

  /** Swap in a different save (for example an imported one) and restart the clock from now. */
  replace(save: SaveData, now: number): void {
    this.current = save
    this.lastTickAt = now
  }

  /** A copy of the current state, caught up to now so a throttled background tab cannot save a stale one. */
  snapshot(now: number): SaveData {
    this.tick(now)
    return {
      ...this.current,
      savedAt: Math.max(now, this.lastTickAt),
      player: { ...this.current.player },
      inventory: { ...this.current.inventory },
      decor: this.current.decor.map((d) => ({ ...d })),
      dirt: { ...this.current.dirt },
      memorial: this.current.memorial.map((m) => ({ ...m })),
      claimed: [...this.current.claimed],
      orderDoneAt: { ...this.current.orderDoneAt },
      furniture: this.current.furniture.map((d) => ({ ...d })),
      furnitureStock: { ...this.current.furnitureStock },
      ground: { ...this.current.ground },
      fish: this.current.fish.map((f) => ({ ...f })),
    }
  }
}
