import type * as THREE_NS from 'three'
import type { Zone } from '../../data/types'
import { createBillboard, type Billboard } from './billboard'

type THREE = typeof THREE_NS

type Box = THREE_NS.Box3

export const ZONE_WATER: Record<Zone, number> = { freshwater: 0x7fd8b0, coral: 0x7fd0e8, deepsea: 0x5f8fe8 }

/** Translucent water for each volume of a tank room. Cylinders for the jellyfish tubes. Taps pass through it. */
export function buildTankWater(T: THREE, volumes: readonly Box[], zone: Zone, kind: 'box' | 'cylinder'): THREE_NS.Group {
  const g = new T.Group()
  for (const box of volumes) {
    const size = box.getSize(new T.Vector3())
    const center = box.getCenter(new T.Vector3())
    const geo = kind === 'cylinder' ? new T.CylinderGeometry(size.x / 2, size.x / 2, size.y, 28) : new T.BoxGeometry(size.x, size.y, size.z)
    const mat = new T.MeshBasicMaterial({ color: ZONE_WATER[zone], transparent: true, opacity: 0.38, depthWrite: false })
    const mesh = new T.Mesh(geo, mat)
    mesh.position.copy(center)
    mesh.renderOrder = 5
    mesh.raycast = () => {} // never catches taps
    g.add(mesh)
    // a brighter skin on the surface, so the top of the water catches the light
    const topGeo = kind === 'cylinder' ? new T.CircleGeometry(size.x / 2, 28) : new T.PlaneGeometry(size.x, size.z)
    const top = new T.Mesh(
      topGeo,
      new T.MeshBasicMaterial({ color: new T.Color(ZONE_WATER[zone]).lerp(new T.Color(0xffffff), 0.55), transparent: true, opacity: 0.55, depthWrite: false }),
    )
    top.rotation.x = -Math.PI / 2
    top.position.set(center.x, box.max.y - 0.01, center.z)
    top.renderOrder = 6
    top.raycast = () => {}
    g.add(top)
  }
  return g
}

/**
 * Split the fish on display over the tanks that can hold them, in proportion to each tank's capacity (no tank gets more
 * than it holds). The same input always gives the same answer, and the fish stay in order: the first slot takes the first
 * ones. Fish that do not fit anywhere are left out.
 */
export function distributeFish(files: readonly string[], slots: readonly { id: string; capacity: number }[]): Map<string, string[]> {
  const out = new Map<string, string[]>(slots.map((s) => [s.id, []]))
  const total = slots.reduce((sum, s) => sum + Math.max(0, s.capacity), 0)
  const n = Math.min(files.length, total)
  if (n === 0) return out
  const shares = slots.map((s) => (n * Math.max(0, s.capacity)) / total)
  const counts = shares.map((x) => Math.floor(x))
  let left = n - counts.reduce((a, b) => a + b, 0)
  const byRemainder = slots
    .map((_, i) => ({ i, rem: shares[i] - counts[i] }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i)
  for (const { i } of byRemainder) {
    if (left === 0) break
    if (counts[i] < Math.max(0, slots[i].capacity)) {
      counts[i]++
      left--
    }
  }
  let next = 0
  slots.forEach((s, i) => {
    out.get(s.id)?.push(...files.slice(next, next + counts[i]))
    next += counts[i]
  })
  return out
}

interface Swimmer {
  bb: Billboard
  box: Box
  phase: number
  speed: number
  h: number
}

/** Fish pictures drifting about inside the water of one tank room. */
export class FishSwarm {
  private swimmers: Swimmer[] = []
  private signature = ''

  constructor(
    private readonly T: THREE,
    private readonly layer: THREE_NS.Group,
    private readonly volumes: readonly Box[],
    /** The most fish this room holds (a jellyfish room holds one per tube). */
    private readonly capacity: number,
    private readonly loadTexture: (file: string, onReady: (t: THREE_NS.Texture) => void) => void,
  ) {}

  /** Show these fish picture files (extra ones beyond the capacity are left out). Rebuilds only when the set changes. */
  setFish(files: readonly string[]): void {
    const shown = files.slice(0, this.capacity)
    const sig = shown.join('|')
    if (sig === this.signature) return
    this.signature = sig
    this.clear()
    if (this.volumes.length === 0) return
    shown.forEach((file, i) => {
      const box = this.volumes[i % this.volumes.length]
      const size = box.getSize(new this.T.Vector3())
      const h = Math.min(0.6, size.y * 0.4)
      const bb = createBillboard(this.T, {})
      this.layer.add(bb.root)
      const s: Swimmer = { bb, box, phase: i * 2.3, speed: 0.35 + (i % 3) * 0.1, h }
      this.swimmers.push(s)
      this.loadTexture(file, (t) => {
        if (this.swimmers.includes(s)) bb.setTexture(t, h)
      })
    })
  }

  /** Advance the swimming; `t` is seconds. */
  update(t: number): void {
    for (const s of this.swimmers) {
      const c = s.box.getCenter(new this.T.Vector3())
      const size = s.box.getSize(new this.T.Vector3())
      const rx = Math.max(0, size.x / 2 - s.h * 0.9)
      const ry = Math.max(0, size.y / 2 - s.h * 0.9)
      const a = t * s.speed + s.phase
      s.bb.root.position.set(c.x + Math.sin(a) * rx, c.y - s.h / 2 + Math.sin(a * 1.7 + 1) * ry * 0.7, c.z + Math.sin(a * 0.6) * (size.z / 2 - 0.15) * 0.5)
      s.bb.setPose({ lift: 0, squash: 1, facing: Math.cos(a) >= 0 ? 1 : -1 })
    }
  }

  clear(): void {
    for (const s of this.swimmers) {
      this.layer.remove(s.bb.root)
      s.bb.dispose()
    }
    this.swimmers = []
  }

  dispose(): void {
    this.clear()
    this.signature = ''
  }
}

interface Bubble {
  x: number
  z: number
  speed: number
  phase: number
}

/** Small bubbles rising through the water of a tank room. */
export class Bubbles {
  private readonly tex: THREE_NS.Texture
  private readonly layers: { points: THREE_NS.Points; box: Box; bubbles: Bubble[] }[] = []

  constructor(
    private readonly T: THREE,
    parent: THREE_NS.Group,
    volumes: readonly Box[],
    perVolume = 14,
  ) {
    const c = document.createElement('canvas')
    c.width = c.height = 32
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15)
    g.addColorStop(0, 'rgba(255,255,255,0.25)')
    g.addColorStop(0.75, 'rgba(255,255,255,0.35)')
    g.addColorStop(0.9, 'rgba(255,255,255,0.95)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 32, 32)
    this.tex = new T.CanvasTexture(c)
    for (const box of volumes) {
      const size = box.getSize(new T.Vector3())
      const bubbles: Bubble[] = Array.from({ length: perVolume }, (_, i) => ({
        x: (pseudo(i * 3 + 1) - 0.5) * size.x * 0.8,
        z: (pseudo(i * 3 + 2) - 0.5) * size.z * 0.6,
        speed: 0.12 + pseudo(i * 3 + 3) * 0.16,
        phase: pseudo(i * 7 + 5),
      }))
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.BufferAttribute(new Float32Array(perVolume * 3), 3))
      const mat = new T.PointsMaterial({ map: this.tex, size: 0.1, transparent: true, depthWrite: false, sizeAttenuation: true })
      const points = new T.Points(geo, mat)
      points.frustumCulled = false
      points.renderOrder = 6
      points.raycast = () => {}
      parent.add(points)
      this.layers.push({ points, box, bubbles })
    }
  }

  update(t: number): void {
    for (const l of this.layers) {
      const c = l.box.getCenter(new this.T.Vector3())
      const size = l.box.getSize(new this.T.Vector3())
      const attr = l.points.geometry.getAttribute('position') as THREE_NS.BufferAttribute
      l.bubbles.forEach((b, i) => {
        const u = (t * b.speed + b.phase) % 1
        attr.setXYZ(i, c.x + b.x + Math.sin(t * 1.3 + b.phase * 9) * 0.03, l.box.min.y + u * size.y, c.z + b.z)
      })
      attr.needsUpdate = true
    }
  }

  dispose(): void {
    for (const l of this.layers) {
      l.points.removeFromParent()
      l.points.geometry.dispose()
      ;(l.points.material as THREE_NS.Material).dispose()
    }
    this.layers.length = 0
    this.tex.dispose()
  }
}

/** A repeatable pseudo-random number in 0..1 for an index. */
function pseudo(n: number): number {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
