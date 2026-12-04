import type { Zone } from '../../data/types'
import { ZONE_LABELS } from '../tank2d/layout'

export interface Point2 {
  x: number
  z: number
}

/** The part of the shop floor the keeper may stand on (metres, world coordinates). */
export const FLOOR = { minX: -2.45, maxX: 2.45, minZ: -1.9, maxZ: 1.95 } as const

/** Where the keeper first appears (in the open, in front of the tanks). */
export const START: Point2 = { x: -0.2, z: 1.4 }

export interface Rect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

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

const TANK_SCALE = 0.9
const TANK_SIZE = { w: 1.24 * TANK_SCALE, d: 0.63 * TANK_SCALE }

export const HOTSPOTS: readonly Hotspot[] = [
  { id: 'counter', label: '進貨商店', action: { kind: 'shop' }, pos: { x: -1.45, z: -1.55 }, stand: { x: -1.45, z: -0.7 } },
  { id: 'tank_freshwater', label: ZONE_LABELS.freshwater, action: { kind: 'tank', zone: 'freshwater' }, pos: { x: -0.8, z: 0.15 }, stand: { x: -0.8, z: 0.95 } },
  { id: 'tank_coral', label: ZONE_LABELS.coral, action: { kind: 'tank', zone: 'coral' }, pos: { x: 0.55, z: 0.15 }, stand: { x: 0.55, z: 0.95 } },
  { id: 'tank_deepsea', label: ZONE_LABELS.deepsea, action: { kind: 'tank', zone: 'deepsea' }, pos: { x: 1.9, z: 0.15 }, stand: { x: 1.9, z: 0.95 } },
]

/** A 3D model standing in the room. Models have their origin at the bottom centre and face +z. */
export interface PropPlacement {
  /** Matches a hotspot id when the prop is one; otherwise just a name. */
  id: string
  /** The file under public/assets/models. */
  file: string
  x: number
  z: number
  /** Turn around the vertical axis, in radians (0 or a quarter turn). */
  rotY: number
  scale: number
  /** Floor footprint before turning, in metres, already including the scale. */
  size: { w: number; d: number }
  /** False for things the keeper can walk under or past (the awning). Defaults to true. */
  obstacle?: boolean
}

/** The furniture. Add a line here to put another model in the shop. */
export const PROPS: readonly PropPlacement[] = [
  { id: 'counter', file: 'shop_counter.glb', x: -1.45, z: -1.55, rotY: 0, scale: 1, size: { w: 1.48, d: 0.7 } },
  { id: 'shelf', file: 'shop_shelf.glb', x: -2.3, z: 0.45, rotY: Math.PI / 2, scale: 1, size: { w: 1.27, d: 0.48 } },
  { id: 'tank_freshwater', file: 'shop_tank_stand.glb', x: -0.8, z: 0.15, rotY: 0, scale: TANK_SCALE, size: TANK_SIZE },
  { id: 'tank_coral', file: 'shop_tank_stand.glb', x: 0.55, z: 0.15, rotY: 0, scale: TANK_SCALE, size: TANK_SIZE },
  { id: 'tank_deepsea', file: 'shop_tank_stand.glb', x: 1.9, z: 0.15, rotY: 0, scale: TANK_SCALE, size: TANK_SIZE },
  { id: 'crates', file: 'shop_crates.glb', x: 2.1, z: -1.8, rotY: 0, scale: 1, size: { w: 0.89, d: 0.44 } },
  { id: 'plant', file: 'shop_plant.glb', x: 2.15, z: -1.1, rotY: 0, scale: 1, size: { w: 0.78, d: 0.83 } },
  { id: 'awning', file: 'shop_awning.glb', x: 1.3, z: -2.0, rotY: 0, scale: 1, size: { w: 2.33, d: 0.85 }, obstacle: false },
]

/** The floor each solid prop covers, for keeping the keeper from walking through it. */
export function obstacleRects(): Rect[] {
  return PROPS.filter((p) => p.obstacle !== false).map((p) => {
    const turned = Math.abs(Math.sin(p.rotY)) > 0.5
    const hw = (turned ? p.size.d : p.size.w) / 2
    const hd = (turned ? p.size.w : p.size.d) / 2
    return { minX: p.x - hw, maxX: p.x + hw, minZ: p.z - hd, maxZ: p.z + hd }
  })
}

export function hotspotById(id: string): Hotspot | undefined {
  return HOTSPOTS.find((h) => h.id === id)
}
