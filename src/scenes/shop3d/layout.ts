export interface Point2 {
  x: number
  z: number
}

export interface Rect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

/** The nearest point to `p` that lies inside `area`. */
export function clampTo(area: Rect, p: Point2): Point2 {
  return {
    x: Math.min(area.maxX, Math.max(area.minX, p.x)),
    z: Math.min(area.maxZ, Math.max(area.minZ, p.z)),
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
