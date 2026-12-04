import type { Game } from '../../game/game'
import { getSpecies, spriteUrl } from '../../data/species'
import type { Species } from '../../data/types'
import type { FishState } from '../../sim/fish'
import { getTheme } from '../../theme/themeConfig'
import type { Scene } from '../types'
import { growthScale, initialSwimmer, swimStep, type Bounds, type Swimmer } from './motion'
import { drawPlaceholderFish } from './placeholderFish'

type SpriteState = HTMLImageElement | 'loading' | 'failed'

export class Tank2DScene implements Scene {
  readonly id = 'tank2d' as const
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private observer: ResizeObserver | null = null
  private raf = 0
  private lastTime = 0
  private bounds: Bounds = { w: 300, h: 300 }
  private swimmers = new Map<string, Swimmer>()
  private sprites = new Map<number, SpriteState>()

  constructor(private readonly game: Game) {}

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
    const palette = getTheme('ocean-blue').palette
    const water = ctx.createLinearGradient(0, 0, 0, h)
    water.addColorStop(0, palette.water)
    water.addColorStop(1, palette.waterDeep)
    ctx.fillStyle = water
    ctx.fillRect(0, 0, w, h)

    const base = Math.min(w, h) * 0.28
    for (const fish of this.game.save.fish) {
      let s = this.swimmers.get(fish.id) ?? initialSwimmer(fish.id, this.bounds)
      if (fish.stage === 'egg') {
        this.swimmers.set(fish.id, s)
        this.drawEgg(ctx, s.x, h - 14, base * growthScale(fish))
        continue
      }
      s = swimStep(s, dtMs, this.bounds)
      this.swimmers.set(fish.id, s)
      this.drawFish(ctx, fish, s, base * growthScale(fish))
    }
  }

  private drawEgg(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.beginPath()
    ctx.arc(x, y, Math.max(4, size * 0.4), 0, Math.PI * 2)
    ctx.fill()
  }

  private drawFish(ctx: CanvasRenderingContext2D, fish: FishState, s: Swimmer, size: number): void {
    let species: Species
    try {
      species = getSpecies(fish.speciesId)
    } catch {
      return // a save that names an unknown species must not stop the whole tank
    }
    const facing = s.vx < 0 ? -1 : 1
    const sprite = this.spriteFor(species)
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

  private spriteFor(species: Species): SpriteState {
    const known = this.sprites.get(species.id)
    if (known) return known
    const img = new Image()
    this.sprites.set(species.id, 'loading')
    img.onload = () => this.sprites.set(species.id, img)
    img.onerror = () => this.sprites.set(species.id, 'failed')
    img.src = spriteUrl(species)
    return 'loading'
  }
}
