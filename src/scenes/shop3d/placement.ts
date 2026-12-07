import { furnitureById, type FurnitureDef, type PlacedFurniture } from '../../data/furniture'
import { HALL_BOUNDS, HOTSPOTS, START, obstacleRects, type Placement } from './hall'
import type { Point2, Rect } from './layout'
import { BUILD_AREA, FULL_BUILD_AREA, FULL_NO_BUILD, MOUNTS, NO_BUILD, type Mount } from './plaza'
import { ENTRANCE, visitSpots } from './visitors'
import { unreachable } from './walk'

/** Furniture stands on a 0.5 m grid. */
const GRID = 0.5

/** How far a piece must stay from a place people stand or arrive at. */
export const CLEARANCE = 0.8

export type Rot = number

/** The nearest point of the 0.5 m grid. */
export function snap(p: Point2): Point2 {
  const r = (v: number) => Math.round(v / GRID) * GRID + 0 // + 0 turns -0 into 0
  return { x: r(p.x), z: r(p.z) }
}

/** The floor a piece covers once turned and set down at `at`; null for pieces people can walk over or that hang on a wall. */
export function footprintRect(def: FurnitureDef, at: Point2, rot: Rot): Rect | null {
  if (def.kind !== 'floor' || !def.footprint) return null
  if (Number.isInteger(rot)) {
    const turned = ((rot % 2) + 2) % 2 === 1
    const hw = (turned ? def.footprint.d : def.footprint.w) / 2
    const hd = (turned ? def.footprint.w : def.footprint.d) / 2
    return { minX: at.x - hw, maxX: at.x + hw, minZ: at.z - hd, maxZ: at.z + hd }
  }
  const rad = (rot * Math.PI) / 2
  const c = Math.abs(Math.cos(rad))
  const s = Math.abs(Math.sin(rad))
  const hw = (def.footprint.w * c + def.footprint.d * s) / 2
  const hd = (def.footprint.w * s + def.footprint.d * c) / 2
  return { minX: at.x - hw, maxX: at.x + hw, minZ: at.z - hd, maxZ: at.z + hd }
}

/** The floor rectangles of the placed pieces that are solid. A new array on every call (the path finder caches by identity). */
export function furnitureObstacles(placed: readonly PlacedFurniture[]): Rect[] {
  const out: Rect[] = []
  for (const p of placed) {
    const def = furnitureById(p.itemId)
    const rect = def && footprintRect(def, p, p.rot)
    if (rect) out.push(rect)
  }
  return out
}

const overlaps = (a: Rect, b: Rect) => a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ
const inside = (inner: Rect, outer: Rect) => inner.minX >= outer.minX && inner.maxX <= outer.maxX && inner.minZ >= outer.minZ && inner.maxZ <= outer.maxZ
const contains = (r: Rect, p: Point2) => p.x > r.minX && p.x < r.maxX && p.z > r.minZ && p.z < r.maxZ
const distanceTo = (r: Rect, p: Point2) => Math.hypot(Math.max(r.minX - p.x, 0, p.x - r.maxX), Math.max(r.minZ - p.z, 0, p.z - r.maxZ))

/** Why a spot is refused. canPlace folds all but 'bad-mount' into 'blocked'. */
export type PlacementIssue = 'ok' | 'bad-mount' | 'outside' | 'no-build' | 'overlap' | 'too-close' | 'no-route'

/** Where visitors and the keeper stand or arrive, which furniture must keep clear and walkable. */
function waypoints(marketOpen: boolean): Point2[] {
  return [...visitSpots(marketOpen), ENTRANCE, ...HOTSPOTS.map((h) => h.stand)]
}

let cachedBaseKey = ''
let cachedBaseObstacles: Rect[] = []

function baseObstaclesFor(placed: readonly PlacedFurniture[], marketOpen: boolean, excludeEditable: boolean): Rect[] {
  const key = `${marketOpen ? 1 : 0}|${excludeEditable ? 1 : 0}|${placed.map((p) => `${p.uid}:${p.itemId}:${p.x}:${p.z}:${p.rot}`).join(';')}`
  if (key === cachedBaseKey) return cachedBaseObstacles
  cachedBaseKey = key
  cachedBaseObstacles = [...obstacleRects(marketOpen, excludeEditable), ...furnitureObstacles(placed)]
  return cachedBaseObstacles
}

/** Check a piece against every rule. `placed` is everything already standing, not including the candidate. */
export function placementIssue(
  def: FurnitureDef,
  candidate: PlacedFurniture,
  placed: readonly PlacedFurniture[],
  marketOpen: boolean = false,
  excludeEditable: boolean = false,
): PlacementIssue {
  if (def.kind === 'wall') {
    if (!MOUNTS.some((m) => m.id === candidate.mount)) return 'bad-mount'
    return placed.some((p) => p.mount === candidate.mount && p.uid !== candidate.uid) ? 'bad-mount' : 'ok'
  }
  const here: Point2 = { x: candidate.x, z: candidate.z }
  const baseObstacles = baseObstaclesFor(placed, marketOpen, excludeEditable)
  const area = excludeEditable
    ? { ...FULL_BUILD_AREA, maxX: marketOpen ? 18.8 : FULL_BUILD_AREA.maxX }
    : BUILD_AREA
  const noBuild = excludeEditable ? FULL_NO_BUILD : NO_BUILD
  if (def.kind === 'rug') {
    if (here.x < area.minX || here.x > area.maxX || here.z < area.minZ || here.z > area.maxZ) return 'outside'
    if (baseObstacles.some((r) => contains(r, here))) return 'overlap'
    const twin = placed.some((p) => p.uid !== candidate.uid && furnitureById(p.itemId)?.kind === 'rug' && Math.hypot(p.x - here.x, p.z - here.z) < GRID)
    return twin ? 'overlap' : 'ok'
  }
  const rect = footprintRect(def, here, candidate.rot)
  if (!rect) return 'bad-mount'
  if (!inside(rect, area)) return 'outside'
  if (noBuild.some((r) => overlaps(rect, r))) return 'no-build'
  if (baseObstacles.some((r) => overlaps(rect, r))) return 'overlap'
  if (!excludeEditable) {
    const stops = [...waypoints(marketOpen), START]
    if (stops.some((s) => distanceTo(rect, s) < CLEARANCE)) return 'too-close'
  }
  // it must not cut anyone off: everywhere people stop is still reachable from where the keeper starts
  return unreachable(START, excludeEditable ? [ENTRANCE] : waypoints(marketOpen), baseObstacles, HALL_BOUNDS, rect).length > 0 ? 'no-route' : 'ok'
}

/** Can this piece go here? 'bad-mount' for a wall piece without a free hanging spot, 'blocked' for any other refusal. */
export function canPlace(
  def: FurnitureDef,
  candidate: PlacedFurniture,
  placed: readonly PlacedFurniture[],
  marketOpen: boolean = false,
  excludeEditable: boolean = false,
): 'ok' | 'blocked' | 'bad-mount' {
  const issue = placementIssue(def, candidate, placed, marketOpen, excludeEditable)
  return issue === 'ok' || issue === 'bad-mount' ? issue : 'blocked'
}

/** Where a placed piece stands in the 3D hall: a floor piece at its spot turned by rot quarter turns, a wall piece on its mount. */
export function furniturePlacement(p: PlacedFurniture): Placement {
  const def = furnitureById(p.itemId)
  const file = def?.file ?? `${p.itemId}.glb`
  const mount = p.mount === undefined ? undefined : MOUNTS.find((m) => m.id === p.mount)
  if (mount) return { id: p.uid, file, x: mount.x, y: mount.y, z: mount.z, rotY: mount.rotY }
  return { id: p.uid, file, x: p.x, z: p.z, rotY: (p.rot * Math.PI) / 2 }
}

/** How far from a hanging spot a floor point may be and still pick it. */
const MOUNT_REACH = 2.5

/** The hanging spot closest to a point on the floor, or null when none is within reach. */
export function nearestMount(p: Point2): Mount | null {
  let best: Mount | null = null
  let bestD = MOUNT_REACH
  for (const m of MOUNTS) {
    const d = Math.hypot(m.x - p.x, m.z - p.z)
    if (d < bestD) {
      best = m
      bestD = d
    }
  }
  return best
}
