export type SceneId = 'tank2d' | 'aquarium3d'

export interface Scene {
  readonly id: SceneId
  mount(container: HTMLElement): void
  start(): void
  stop(): void
  unmount(): void
  /** Place furniture from the stock (an item id), or leave build mode (null). Scenes without a hall ignore it. */
  setBuildMode?(itemId: string | null): void
  /** Tidy up what is already placed: pick pieces up, move them, put them away. */
  setOrganizeMode?(): void
}
