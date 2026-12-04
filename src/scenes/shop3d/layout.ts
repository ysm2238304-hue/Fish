import type { Zone } from '../../data/types'
import { ZONE_LABELS } from '../tank2d/layout'

export interface Point2 {
  x: number
  z: number
}

/** The part of the shop floor the keeper may stand on (metres, world coordinates). */
export const FLOOR = { minX: -2.3, maxX: 2.3, minZ: -1.6, maxZ: 1.8 } as const

export function clampToFloor(p: Point2): Point2 {
  return {
    x: Math.min(FLOOR.maxX, Math.max(FLOOR.minX, p.x)),
    z: Math.min(FLOOR.maxZ, Math.max(FLOOR.minZ, p.z)),
  }
}

/** One walking step towards a target at `speed` m/s; never goes past it. */
export function moveToward(pos: Point2, target: Point2, speed: number, dtMs: number): { pos: Point2; arrived: boolean } {
  const dx = target.x - pos.x
  const dz = target.z - pos.z
  const dist = Math.hypot(dx, dz)
  if (dist === 0) return { pos: { ...pos }, arrived: true }
  const step = (speed * Math.max(0, dtMs)) / 1000
  if (step >= dist) return { pos: { ...target }, arrived: true }
  return { pos: { x: pos.x + (dx / dist) * step, z: pos.z + (dz / dist) * step }, arrived: false }
}

/** How far a camera must sit so a sphere of `radius` fits the view on both a tall and a wide screen. */
export function cameraDistance(aspect: number, fovDeg: number, radius: number): number {
  const v = (fovDeg * Math.PI) / 360
  const h = Math.atan(Math.tan(v) * aspect)
  return radius / Math.sin(Math.min(v, h))
}

export type HotspotAction = { kind: 'shop' } | { kind: 'tank'; zone: Zone }

/** Something in the room the player can tap. Add an entry here (and handle its action) to add an interaction. */
export interface Hotspot {
  id: string
  label: string
  action: HotspotAction
  /** Where the prop sits on the floor. */
  pos: Point2
  /** Where the keeper walks to before the action happens. */
  stand: Point2
}

export const HOTSPOTS: readonly Hotspot[] = [
  { id: 'counter', label: '進貨商店', action: { kind: 'shop' }, pos: { x: -1.0, z: -1.2 }, stand: { x: -1.0, z: -0.4 } },
  { id: 'tank_freshwater', label: ZONE_LABELS.freshwater, action: { kind: 'tank', zone: 'freshwater' }, pos: { x: -1.3, z: 0.9 }, stand: { x: -1.3, z: 1.5 } },
  { id: 'tank_coral', label: ZONE_LABELS.coral, action: { kind: 'tank', zone: 'coral' }, pos: { x: 0.1, z: 0.9 }, stand: { x: 0.1, z: 1.5 } },
  { id: 'tank_deepsea', label: ZONE_LABELS.deepsea, action: { kind: 'tank', zone: 'deepsea' }, pos: { x: 1.5, z: 0.9 }, stand: { x: 1.5, z: 1.5 } },
]

export function hotspotById(id: string): Hotspot | undefined {
  return HOTSPOTS.find((h) => h.id === id)
}
