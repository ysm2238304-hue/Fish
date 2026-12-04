import type { Scene, SceneId } from './types'

/** Runs at most one scene at a time: the old one is stopped and unmounted before the next is mounted. */
export class SceneManager {
  private current: Scene | null = null

  constructor(
    private readonly container: HTMLElement,
    private readonly factories: Record<SceneId, () => Scene>,
  ) {}

  active(): SceneId | null {
    return this.current?.id ?? null
  }

  /** The scene on show, if any. */
  scene(): Scene | null {
    return this.current
  }

  switchTo(id: SceneId): void {
    if (this.current?.id === id) return
    this.teardown()
    const next = this.factories[id]()
    try {
      next.mount(this.container)
    } catch (e) {
      try { next.unmount() } catch { /* a half-mounted scene may not unmount cleanly */ }
      throw e
    }
    this.current = next
    next.start()
  }

  dispose(): void {
    this.teardown()
  }

  private teardown(): void {
    const old = this.current
    this.current = null
    if (!old) return
    old.stop()
    old.unmount()
  }
}
