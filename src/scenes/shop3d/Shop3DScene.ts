import type { Game } from '../../game/game'
import type { Scene } from '../types'
import type { HotspotAction } from './hall'

/** What the 3D hall needs from the page around it. */
export interface Shop3DHooks {
  /** The keeper reached a hotspot and its action should happen (open the shop, open a tank...). */
  act(action: HotspotAction): void
  /** Show a short message to the player. */
  say(message: string): void
  /** 3D cannot be shown on this device; the page should fall back to 2D. */
  unavailable(): void
}

/** Placeholder until the hall scene is built (next task). */
export class Shop3DScene implements Scene {
  readonly id = 'aquarium3d' as const
  constructor(
    private readonly game: Game,
    private readonly hooks: Shop3DHooks,
  ) {}
  mount(): void {
    void this.game
    this.hooks.unavailable()
  }
  start(): void {}
  stop(): void {}
  unmount(): void {}
}
