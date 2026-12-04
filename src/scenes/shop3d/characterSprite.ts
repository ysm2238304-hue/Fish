import type * as THREE_NS from 'three'
import type { Billboard } from './billboard'
import { FEET_INSET, charFiles, legacyFile, walkFrame } from './characters'

export type TextureLoader = (file: string, onReady: (t: THREE_NS.Texture) => void, onError?: () => void) => void

export interface SpriteHeights {
  /** Height of a full-body picture (chars/<key>/...). The canvas is square with some margin around the figure. */
  full: number
  /** Height of the old portrait picture. */
  legacy: number
}

/**
 * Shows the right picture of one character: its full-body standing and walking pictures when they exist,
 * otherwise the old single portrait. Missing pictures never break anything.
 */
export class CharacterSprite {
  private token = 0
  private idle: THREE_NS.Texture | null = null
  private walk: Array<THREE_NS.Texture | null> = []
  private legacy: THREE_NS.Texture | null = null
  private shown: THREE_NS.Texture | null = null

  constructor(
    private readonly bb: Billboard,
    private readonly heights: SpriteHeights,
    private readonly load: TextureLoader,
  ) {}

  /** Use this character. `fallbacks` are other keys whose portrait is used when this one has no picture at all. */
  setKey(key: string, fallbacks: readonly string[] = []): void {
    const token = ++this.token
    this.idle = null
    this.walk = []
    this.legacy = null
    this.shown = null
    const files = charFiles(key)
    const mine = () => token === this.token
    files.walk.forEach((f, i) => {
      this.walk[i] = null
      this.load(f, (t) => {
        if (mine()) this.walk[i] = t
      })
    })
    const loadLegacy = (keys: string[]) => {
      const [k, ...rest] = keys
      if (k === undefined) return
      this.load(legacyFile(k), (t) => {
        if (mine()) this.legacy = t
      }, () => loadLegacy(rest))
    }
    this.load(files.idle, (t) => {
      if (mine()) this.idle = t
    }, () => loadLegacy([key, ...fallbacks]))
  }

  /** True once every walking picture of this character has loaded (they then show the steps themselves). */
  hasWalkFrames(): boolean {
    return this.walk.length > 0 && this.walk.every((t) => t !== null)
  }

  /** Pick the picture for now. Call every frame; the billboard is only touched when the picture changes. */
  update(moving: boolean, walkedMetres: number): void {
    const full = this.idle !== null
    let tex: THREE_NS.Texture | null
    if (full) {
      const walkReady = this.walk.length > 0 && this.walk.every((t) => t !== null)
      tex = moving && walkReady ? this.walk[walkFrame(walkedMetres, this.walk.length)] : this.idle
    } else {
      tex = this.legacy
    }
    if (!tex || tex === this.shown) return
    this.shown = tex
    this.bb.setTexture(tex, full ? this.heights.full : this.heights.legacy, full ? FEET_INSET : 0)
  }
}
