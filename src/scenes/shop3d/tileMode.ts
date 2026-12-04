import type * as THREE_NS from 'three'
import { GROUND_PRICE } from '../../data/economy'
import { EconomyError } from '../../game/economy'
import { groundAt, setGround } from '../../game/furniture'
import type { Game } from '../../game/game'
import { describeEconomyError } from '../../game/shopActions'
import type { Builder } from './buildMode'
import type { Point2 } from './layout'
import { cellAt, type Ground } from './plaza'

type THREE = typeof THREE_NS

export interface TileContext {
  T: THREE
  scene: THREE_NS.Scene
  game: Game
  /** The floor point under a pointer position, or null. */
  groundAt(ev: { clientX: number; clientY: number }): Point2 | null
  /** The saved ground changed: show it and tell the page. */
  changed(): void
  say(text: string): void
  /** The mode ended by itself (Esc). */
  ended(): void
}

const GOOD = 0x4cd47a
const BAD = 0xe85a5a

/** Lay a chosen tile on one 6 m cell of the plaza: a coloured square shows the cell under the pointer, a click pays and re-tiles it. */
export class TileMode implements Builder {
  private overlay: THREE_NS.Mesh | null = null
  private cell: ReturnType<typeof cellAt> = null

  constructor(
    private readonly ctx: TileContext,
    readonly ground: Ground,
  ) {}

  start(): void {
    const { T } = this.ctx
    const mesh = new T.Mesh(
      new T.PlaneGeometry(5.9, 5.9),
      new T.MeshBasicMaterial({ color: GOOD, transparent: true, opacity: 0.35, depthWrite: false }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.visible = false
    mesh.renderOrder = 5
    this.overlay = mesh
    this.ctx.scene.add(mesh)
  }

  stop(): void {
    if (!this.overlay) return
    this.overlay.removeFromParent()
    this.overlay.geometry.dispose()
    ;(this.overlay.material as THREE_NS.Material).dispose()
    this.overlay = null
  }

  hover(ev: { clientX: number; clientY: number }): void {
    const at = this.ctx.groundAt(ev)
    this.cell = at ? cellAt(at) : null
    if (!this.overlay) return
    this.overlay.visible = this.cell !== null
    if (!this.cell) return
    this.overlay.position.set(this.cell.x, 0.05, this.cell.z)
    const fine = groundAt(this.ctx.game.save, this.cell) !== this.ground && this.ctx.game.save.player.coins >= GROUND_PRICE
    ;(this.overlay.material as THREE_NS.MeshBasicMaterial).color.setHex(fine ? GOOD : BAD)
  }

  click(ev: { clientX: number; clientY: number; button: number }): void {
    if (ev.button === 2) return
    this.hover(ev)
    const cell = this.cell
    if (!cell) return this.ctx.say('點廣場上的一格地面')
    if (groundAt(this.ctx.game.save, cell) === this.ground) return this.ctx.say('這一格已經是這種地磚了')
    const ground = this.ground
    try {
      this.ctx.game.apply((save) => setGround(save, cell, ground))
    } catch (e) {
      return this.ctx.say(e instanceof EconomyError ? describeEconomyError(e) : '發生錯誤，請再試一次')
    }
    this.ctx.changed()
    this.hover(ev)
  }

  key(ev: { key: string }): boolean {
    if (ev.key.toLowerCase() !== 'escape') return false
    this.ctx.ended()
    return true
  }
}
