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
    const mat = new T.MeshBasicMaterial({ color: ZONE_WATER[zone], transparent: true, opacity: 0.3, depthWrite: false })
    const mesh = new T.Mesh(geo, mat)
    mesh.position.copy(center)
    mesh.renderOrder = 5
    mesh.raycast = () => {} // never catches taps
    g.add(mesh)
  }
  return g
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
      const h = Math.min(0.45, size.y * 0.4)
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
