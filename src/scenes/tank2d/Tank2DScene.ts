import type { Game } from '../../game/game'
import { SPECIES } from '../../data/species'
import type { Species, Zone } from '../../data/types'
import { getItem, isDecor } from '../../data/items'
import { PEARLS } from '../../data/items'
import { collectCoins, feedFish, healFish, placeDecor, removeDecor, scrapeTank, setDisplayed } from '../../game/economy'
import { describeEconomyError, newFishId } from '../../game/shopActions'
import { fishStatus } from '../../sim/fish'
import { getTheme } from '../../theme/themeConfig'
import type { Scene } from '../types'
import { createImageCache } from './assets'
import { decorSize, hitDecor, hitFish, scrapeAmount, type DecorBox, type Hittable, type ToolState } from './interact'
import { backgroundFile, coverRect } from './layout'
import { TEASE_RADIUS_PX, bobOffset, growthScale, initialSwimmer, swimStep, teaseAt, type Bounds, type Swimmer } from './motion'
import { composePolaroid } from './photo'
import { drawPlaceholderFish } from './placeholderFish'

/** What the tank needs from the page around it. */
export interface TankHooks {
  /** The save changed (coins, inventory...), so the page should refresh what it shows. */
  changed(): void
  /** Show a short message to the player. */
  say(message: string): void
}

/** A short-lived picture or text that floats up from where the player touched. */
interface Effect {
  x: number
  y: number
  age: number
  text?: string
  icon?: string
}

const EFFECT_MS = 1000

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
  private tool: ToolState = { tool: 'pet' }
  private speciesById = new Map<number, Species>(SPECIES.map((sp) => [sp.id, sp]))
  private drawn: Hittable[] = []
  private decorBoxes: DecorBox[] = []
  private effects: Effect[] = []
  private clockMs = 0
  private scrub: { x: number; y: number } | null = null

  constructor(
    private readonly game: Game,
    readonly hooks: TankHooks,
  ) {}

  setZone(zone: Zone): void {
    this.zone = zone
  }

  setTool(tool: ToolState): void {
    this.tool = tool
    this.scrub = null
  }

  /** The tank as a polaroid picture. */
  takePhoto(): Promise<Blob | null> {
    if (!this.canvas) return Promise.resolve(null)
    const frame = this.images.get('polaroid_frame.webp')
    const mask = this.images.get('polaroid_hole.png')
    return composePolaroid(
      this.canvas,
      frame instanceof HTMLImageElement ? frame : null,
      mask instanceof HTMLImageElement ? mask : null,
    )
  }

  mount(container: HTMLElement): void {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'
    container.appendChild(canvas)
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.resize()
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(container)
    canvas.addEventListener('pointerdown', this.onDown)
    canvas.addEventListener('pointermove', this.onMove)
    canvas.addEventListener('pointerup', this.onUp)
    canvas.addEventListener('pointercancel', this.onUp)
    this.images.get('polaroid_frame.webp') // start loading so a photo does not have to wait
    this.images.get('polaroid_hole.png')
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
    this.canvas?.removeEventListener('pointerdown', this.onDown)
    this.canvas?.removeEventListener('pointermove', this.onMove)
    this.canvas?.removeEventListener('pointerup', this.onUp)
    this.canvas?.removeEventListener('pointercancel', this.onUp)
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

  // ---- input ----

  private point(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  private onDown = (e: PointerEvent): void => {
    if (!this.canvas) return
    const p = this.point(e)
    switch (this.tool.tool) {
      case 'pet': {
        const id = hitFish(this.drawn, p.x, p.y)
        if (id) this.petFish(id, p)
        break
      }
      case 'feed': {
        const id = hitFish(this.drawn, p.x, p.y)
        if (id) this.feedFishAt(id, this.tool.foodId, p)
        break
      }
      case 'heal': {
        const id = hitFish(this.drawn, p.x, p.y)
        if (id) this.healFishAt(id, p)
        break
      }
      case 'net': {
        const id = hitFish(this.drawn, p.x, p.y)
        if (id) this.netFish(id, p)
        break
      }
      case 'tease':
        // a knock on the glass: nearby fish turn towards it and dash
        for (const [id, sw] of this.swimmers) this.swimmers.set(id, teaseAt(sw, p.x, p.y, TEASE_RADIUS_PX))
        this.effects.push({ ...p, age: 0, icon: 'emote_sparkle.webp' })
        break
      case 'decor':
        this.decorAt(p, this.tool.itemId)
        break
      case 'scrape':
        this.canvas.setPointerCapture?.(e.pointerId)
        this.scrub = p
        break
    }
  }

  private onMove = (e: PointerEvent): void => {
    if (this.tool.tool !== 'scrape' || !this.scrub) return
    const p = this.point(e)
    const distance = Math.hypot(p.x - this.scrub.x, p.y - this.scrub.y)
    this.scrub = p
    if (distance > 0) this.game.apply((s) => scrapeTank(s, this.zone, scrapeAmount(distance)))
  }

  private onUp = (): void => {
    this.scrub = null
  }

  /** In decorating mode a tap picks up the decoration under it, or else puts down the chosen one. */
  private decorAt(p: { x: number; y: number }, itemId: string | null): void {
    const { w, h } = this.bounds
    const hit = hitDecor(this.decorBoxes, p.x, p.y)
    try {
      if (hit) this.game.apply((s) => removeDecor(s, hit))
      else if (itemId) this.game.apply((s) => placeDecor(s, itemId, this.zone, p.x / w, p.y / h, newFishId(Date.now())))
      else return
    } catch (e) {
      this.hooks.say(describeEconomyError(e))
      return
    }
    this.hooks.changed()
  }

  private petFish(id: string, at: { x: number; y: number }): void {
    const before = this.game.save.player.coins
    const pearlsBefore = PEARLS.map((x) => this.game.save.inventory[x.id] ?? 0)
    try {
      this.game.apply((s) => collectCoins(s, id))
    } catch (e) {
      this.hooks.say(describeEconomyError(e))
      return
    }
    const gained = this.game.save.player.coins - before
    const pearl = PEARLS.find((x, i) => (this.game.save.inventory[x.id] ?? 0) > pearlsBefore[i])
    if (pearl) this.hooks.say(`得到一顆${pearl.zh} ✨（可在商店賣掉，之後也能合成秘方）`)
    this.effects.push(gained > 0 ? { ...at, age: 0, text: `+${gained}`, icon: 'icon_coin.webp' } : { ...at, age: 0, icon: 'emote_heart.webp' })
    this.hooks.changed()
  }

  /** The net takes a fish to the hall, or back from it. */
  private netFish(id: string, at: { x: number; y: number }): void {
    const fish = this.game.save.fish.find((f) => f.id === id)
    if (!fish) return
    const next = !fish.shown
    try {
      this.game.apply((s) => setDisplayed(s, id, next))
    } catch (e) {
      this.hooks.say(describeEconomyError(e))
      return
    }
    const zh = this.speciesById.get(fish.speciesId)?.zh ?? '這條魚'
    this.hooks.say(next ? `${zh} 搬到展廳了，產幣多 25%` : `${zh} 回到後台魚缸休息`)
    this.effects.push({ ...at, age: 0, icon: next ? 'icon_crown.webp' : 'emote_sleepy.webp' })
    this.hooks.changed()
  }

  private healFishAt(id: string, at: { x: number; y: number }): void {
    try {
      this.game.apply((s) => healFish(s, id))
    } catch (e) {
      this.hooks.say(describeEconomyError(e))
      return
    }
    this.effects.push({ ...at, age: 0, icon: 'emote_sparkle.webp' })
    this.hooks.changed()
  }

  private feedFishAt(id: string, foodId: string, at: { x: number; y: number }): void {
    try {
      this.game.apply((s) => feedFish(s, id, foodId, Date.now()))
    } catch (e) {
      this.hooks.say(describeEconomyError(e))
      return
    }
    this.effects.push({ ...at, age: 0, icon: 'emote_sparkle.webp' })
    this.hooks.changed()
  }

  // ---- drawing ----

  private frame(dtMs: number): void {
    const ctx = this.ctx
    if (!ctx) return
    const { w, h } = this.bounds
    this.clockMs += dtMs
    this.drawBackground(ctx, w, h)

    this.drawDecor(ctx, w, h)

    const base = Math.min(w, h) * 0.28
    this.drawn = []
    for (const fish of this.game.save.fish) {
      const species = this.speciesById.get(fish.speciesId)
      if (!species || species.zone !== this.zone) continue // unknown species or another tank
      let s = this.swimmers.get(fish.id) ?? initialSwimmer(fish.id, this.bounds, species.anim)
      if (fish.stage === 'egg') {
        this.swimmers.set(fish.id, s)
        this.drawEgg(ctx, s.x, h - 14, base * growthScale(fish))
        continue
      }
      const status = fishStatus(fish)
      s = swimStep(s, status === 'sick' ? dtMs * 0.5 : dtMs, this.bounds) // a sick fish swims at half speed
      this.swimmers.set(fish.id, s)
      const size = base * growthScale(fish)
      const shown = { ...s, y: s.y + bobOffset(species.anim, this.clockMs, fish.id) }
      this.drawFish(ctx, species, shown, size)
      this.drawn.push({ id: fish.id, x: shown.x, y: shown.y, size })
      const mood = status === 'sick' ? 'emote_sick.webp' : status === 'warning' ? 'emote_hungry.webp' : null
      if (fish.shown) this.drawIcon(ctx, 'icon_crown.webp', shown.x + size * 0.32, shown.y - size * 0.4, Math.max(16, size * 0.22))
      if (mood) this.drawIcon(ctx, mood, shown.x, shown.y - size * 0.55, Math.max(20, size * 0.3))
    }

    this.drawDirt(ctx, w, h)
    this.drawEffects(ctx, dtMs)
    if (this.scrub) this.drawIcon(ctx, 'icon_tool_scraper.webp', this.scrub.x, this.scrub.y, 48)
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

  private drawDecor(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const size = decorSize(w, h)
    this.decorBoxes = []
    for (const d of this.game.save.decor) {
      if (d.zone !== this.zone) continue
      const item = getItem(d.itemId)
      if (!item || !isDecor(item)) continue // an item this version does not know stays in the save, just not drawn
      const box = { uid: d.uid, x: d.x * w, y: d.y * h, size }
      this.decorBoxes.push(box)
      const img = this.images.get(item.file)
      if (img instanceof HTMLImageElement) ctx.drawImage(img, box.x - size / 2, box.y - size, size, size)
    }
  }

  /** Algae on the glass: more green the dirtier the tank. */
  private drawDirt(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const dirt = this.game.save.dirt[this.zone]
    if (dirt <= 0) return
    ctx.fillStyle = `rgba(96, 150, 70, ${(dirt / 100) * 0.45})`
    ctx.fillRect(0, 0, w, h)
  }

  private drawEffects(ctx: CanvasRenderingContext2D, dtMs: number): void {
    this.effects = this.effects.filter((e) => (e.age += dtMs) < EFFECT_MS)
    for (const e of this.effects) {
      const t = e.age / EFFECT_MS
      const y = e.y - 40 * t
      ctx.globalAlpha = 1 - t
      if (e.icon) this.drawIcon(ctx, e.icon, e.x - (e.text ? 18 : 0), y, 32)
      if (e.text) {
        ctx.font = 'bold 22px system-ui, sans-serif'
        ctx.lineWidth = 4
        ctx.strokeStyle = '#ffffff'
        ctx.fillStyle = '#b8860b'
        ctx.strokeText(e.text, e.x, y + 8)
        ctx.fillText(e.text, e.x, y + 8)
      }
      ctx.globalAlpha = 1
    }
  }

  private drawIcon(ctx: CanvasRenderingContext2D, file: string, cx: number, cy: number, size: number): void {
    const img = this.images.get(file)
    if (img instanceof HTMLImageElement) ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size)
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
