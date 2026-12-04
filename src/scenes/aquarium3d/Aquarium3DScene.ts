import type { Scene } from '../types'

/** Placeholder: the real 3D aquarium arrives in a later phase. */
export class Aquarium3DScene implements Scene {
  readonly id = 'aquarium3d' as const
  private el: HTMLElement | null = null

  mount(container: HTMLElement): void {
    const el = document.createElement('div')
    el.textContent = '3D 水族館（第二階段實作）'
    el.style.cssText = 'display:flex;align-items:center;justify-content:center;height:100%;color:var(--ink)'
    container.appendChild(el)
    this.el = el
  }

  start(): void {}

  stop(): void {}

  unmount(): void {
    this.el?.remove()
    this.el = null
  }
}
