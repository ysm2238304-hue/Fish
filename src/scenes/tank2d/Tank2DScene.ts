import type { Game } from '../../game/game'
import { SPECIES } from '../../data/species'
import type { Species, Zone } from '../../data/types'
import { getTheme } from '../../theme/themeConfig'
import type { Scene } from '../types'
import { createImageCache } from './assets'
import { backgroundFile, coverRect } from './layout'
import { growthScale, initialSwimmer, swimStep, type Bounds, type Swimmer } from './motion'
import { drawPlaceholderFish } from './placeholderFish'

/** What the tank needs from the page around it. */
export interface TankHooks {
  /** The save changed (coins, inventory...), so the page should refresh what it shows. */
  changed(): void
  /** Show a short message to the player. */
  say(message: string): void
}

export class Tank2DScene implements Scene {
  readonly id = 'tank2d' as const
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private observer: ResizeObserver | null = null
  private raf = 0
  private lastTime = 0
  private bounds: Bounds = { w: 300, h: 300 }
  private swimmers = new Map<string, Swimmer>()
  private images = createImageCache()
  private zone: Zone = 'freshwater'
  private speciesById = new Map<number, Species>(SPECIES.map((sp) => [sp.id, sp]))

  constructor(
    private readonly game: Game,
    readonly hooks: TankHooks,
  ) {}

  setZone(zone: Zone): void {
    this.zone = zone
  }

  mount(container: HTMLElement): void {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%'
    container.appendChild(canvas)
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.resize()
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(container)
  }

  start(): void {
    this.lastTime = performance.now()
    const loop = (t: number) => {
      const dt = Math.min(100, Math.max(0, t - this.lastTime))
      this.lastTime = t
      this.frame(dt)
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  unmount(): void {
    this.stop()
    this.observer?.disconnect()
    this.observer = null
    this.canvas?.remove()
    this.canvas = null
    this.ctx = null
  }

  private resize(): void {
    const canvas = this.canvas
    if (!canvas) return
    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth || 300
    const h = canvas.clientHeight || 300
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.bounds = { w, h }
  }

  private frame(dtMs: number): void {
    const ctx = this.ctx
    if (!ctx) return
    const { w, h } = this.bounds
    this.drawBackground(ctx, w, h)

    const base = Math.min(w, h) * 0.28
    for (const fish of this.game.save.fish) {
      const species = this.speciesById.get(fish.speciesId)
      if (!species || species.zone !== this.zone) continue // unknown species or another tank
      let s = this.swimmers.get(fish.id) ?? initialSwimmer(fish.id, this.bounds)
      if (fish.stage === 'egg') {
        this.swimmers.set(fish.id, s)
        this.drawEgg(ctx, s.x, h - 14, base * growthScale(fish))
        continue
      }
      s = swimStep(s, dtMs, this.bounds)
      this.swimmers.set(fish.id, s)
      this.drawFish(ctx, species, s, base * growthScale(fish))
    }
  }

  private drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const bg = this.images.get(backgroundFile(this.zone, w, h))
    if (bg instanceof HTMLImageElement) {
      const r = coverRect(bg.naturalWidth, bg.naturalHeight, w, h)
      ctx.drawImage(bg, r.x, r.y, r.w, r.h)
      return
    }
    const palette = getTheme('ocean-blue').palette
    const water = ctx.createLinearGradient(0, 0, 0, h)
    water.addColorStop(0, palette.water)
    water.addColorStop(1, palette.waterDeep)
    ctx.fillStyle = water
    ctx.fillRect(0, 0, w, h)
  }

  private drawEgg(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    const egg = this.images.get(`egg_${this.zone}.webp`)
    if (egg instanceof HTMLImageElement) {
      const d = Math.max(16, size)
      ctx.drawImage(egg, x - d / 2, y - d, d, d)
      return
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.beginPath()
    ctx.arc(x, y, Math.max(4, size * 0.4), 0, Math.PI * 2)
    ctx.fill()
  }

  private drawFish(ctx: CanvasRenderingContext2D, species: Species, s: Swimmer, size: number): void {
    const facing = s.vx < 0 ? -1 : 1
    const sprite = this.images.get(`fish/${species.file}`)
    if (sprite instanceof HTMLImageElement) {
      ctx.save()
      ctx.translate(s.x, s.y)
      ctx.scale(facing, 1)
      ctx.drawImage(sprite, -size / 2, -size / 2, size, size)
      ctx.restore()
    } else if (sprite === 'failed') {
      drawPlaceholderFish(ctx, species, s.x, s.y, size / 110, facing)
    }
  }
}
