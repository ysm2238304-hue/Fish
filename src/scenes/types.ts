export type SceneId = 'tank2d' | 'aquarium3d'

export interface Scene {
  readonly id: SceneId
  mount(container: HTMLElement): void
  start(): void
  stop(): void
  unmount(): void
}
