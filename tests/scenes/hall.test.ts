import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ZONES } from '../../src/data/types'
import {
  CAM_DIR,
  CAM_LIMITS,
  HALL_BOUNDS,
  HOTSPOTS,
  INITIAL_TARGET,
  PLACEMENTS,
  START,
  WORLD_FILES,
  clampDist,
  clampTarget,
  hotspotById,
  obstacleRects,
  panDelta,
} from '../../src/scenes/shop3d/hall'
import { findPath, isFree } from '../../src/scenes/shop3d/walk'

const dot = (a: { x: number; z: number }, b: { x: number; z: number }) => a.x * b.x + a.z * b.z

describe('placements', () => {
  it('have unique ids', () => {
    expect(new Set(PLACEMENTS.map((p) => p.id)).size).toBe(PLACEMENTS.length)
  })
  it('only use model files that exist in public/assets/models', () => {
    for (const f of WORLD_FILES) expect(existsSync(join(__dirname, '../../public/assets/models', f)), f).toBe(true)
  })
  it('lists every file once', () => {
    expect(new Set(WORLD_FILES).size).toBe(WORLD_FILES.length)
    for (const p of PLACEMENTS) expect(WORLD_FILES).toContain(p.file)
  })
  it('hide the rooms own floor so the lobby tiles show', () => {
    for (const id of ['hall_coral', 'hall_forest', 'hall_jellyfish']) {
      expect(PLACEMENTS.find((p) => p.id === id)?.hide, id).toContain('floor_slab')
    }
  })
  it('leave the ceiling lamp out', () => {
    expect(PLACEMENTS.some((p) => p.file === 'shop_lamp.glb')).toBe(false)
  })
})

describe('lobby front wall', () => {
  const low = PLACEMENTS.filter((p) => p.file === 'kit_wall_low_6m.glb')
  it('closes the lobby front with low walls from the west wall to the east edge', () => {
    expect(low.map((p) => p.x).sort((a, b) => a - b)).toEqual([-6, 0, 6])
    for (const p of low) expect(p.z).toBe(3)
    expect(PLACEMENTS.some((p) => p.file === 'kit_wall_low_corner.glb' && p.x === 9 && p.z === 3)).toBe(true)
  })
  it('puts the porthole wall in the west wall', () => {
    const p = PLACEMENTS.find((x) => x.file === 'kit_wall_porthole.glb')
    expect(p?.x).toBe(-9)
  })
  it('stops the keeper at the low wall, and still lets the keeper reach the front of the lobby', () => {
    const rects = obstacleRects()
    expect(isFree({ x: 0, z: 2.95 }, rects, HALL_BOUNDS)).toBe(false)
    expect(isFree({ x: 0, z: 2.4 }, rects, HALL_BOUNDS)).toBe(true)
    // the plaza now lies beyond the wall, so the wall is something to walk around, not the edge of the world
    const path = findPath({ x: 0, z: 0 }, { x: 0, z: 2.4 }, rects, HALL_BOUNDS)
    expect(path.length).toBeGreaterThan(0)
    expect(path[path.length - 1].z).toBeCloseTo(2.4, 6)
  })
})

describe('obstacles', () => {
  it('stay inside the hall', () => {
    for (const r of obstacleRects()) {
      expect(r.minX).toBeGreaterThanOrEqual(HALL_BOUNDS.minX - 1)
      expect(r.maxX).toBeLessThanOrEqual(HALL_BOUNDS.maxX + 1)
      expect(r.minZ).toBeGreaterThanOrEqual(HALL_BOUNDS.minZ - 1)
      expect(r.maxZ).toBeLessThanOrEqual(HALL_BOUNDS.maxZ + 1)
    }
  })
  it('swap width and depth for a prop turned a quarter turn', () => {
    const shelf = PLACEMENTS.find((p) => p.id === 'shop_plush_shelf')!
    const rects = obstacleRects()
    const r = rects.find((q) => Math.abs((q.minX + q.maxX) / 2 - shelf.x) < 1e-6 && Math.abs((q.minZ + q.maxZ) / 2 - shelf.z) < 1e-6)!
    expect(r.maxX - r.minX).toBeCloseTo(shelf.footprint!.d, 6)
    expect(r.maxZ - r.minZ).toBeCloseTo(shelf.footprint!.w, 6)
  })
})

describe('hotspots', () => {
  it('have one shop counter and one tank per zone, with unique ids', () => {
    expect(HOTSPOTS.filter((h) => h.action.kind === 'shop')).toHaveLength(1)
    const zones = HOTSPOTS.flatMap((h) => (h.action.kind === 'tank' ? [h.action.zone] : []))
    expect([...zones].sort()).toEqual([...ZONES].sort())
    expect(new Set(HOTSPOTS.map((h) => h.id)).size).toBe(HOTSPOTS.length)
  })
  it('map the jellyfish room to the deep sea tank', () => {
    expect(hotspotById('tank_deepsea')?.action).toEqual({ kind: 'tank', zone: 'deepsea' })
    expect(PLACEMENTS.find((p) => p.id === 'hall_jellyfish')?.zone).toBe('deepsea')
    expect(PLACEMENTS.find((p) => p.id === 'hall_forest')?.zone).toBe('freshwater')
    expect(PLACEMENTS.find((p) => p.id === 'hall_coral')?.zone).toBe('coral')
  })
  it('let the keeper stand in the open at every hotspot, and start in the open', () => {
    const rects = obstacleRects()
    for (const h of HOTSPOTS) expect(isFree(h.stand, rects, HALL_BOUNDS), h.id).toBe(true)
    expect(isFree(START, rects, HALL_BOUNDS)).toBe(true)
  })
  it('can be walked to from the start', () => {
    const rects = obstacleRects()
    for (const h of HOTSPOTS) {
      const path = findPath(START, h.stand, rects, HALL_BOUNDS)
      expect(path.length, h.id).toBeGreaterThan(0)
      expect(path[path.length - 1], h.id).toEqual(h.stand)
    }
  })
  it('can be walked between each other, in both directions', () => {
    const rects = obstacleRects()
    for (const a of HOTSPOTS) {
      for (const b of HOTSPOTS) {
        if (a === b) continue
        expect(findPath(a.stand, b.stand, rects, HALL_BOUNDS).length, `${a.id}->${b.id}`).toBeGreaterThan(0)
      }
    }
  })
  it('finds a path across the whole hall quickly', () => {
    const t = performance.now()
    findPath({ x: -8, z: 2.5 }, { x: 13.5, z: -4.8 }, obstacleRects(), HALL_BOUNDS)
    expect(performance.now() - t).toBeLessThan(300)
  })
  it('find a hotspot by id', () => {
    expect(hotspotById('counter')?.action.kind).toBe('shop')
    expect(hotspotById('nope')).toBeUndefined()
  })
})

describe('camera', () => {
  it('keeps the target near the hall', () => {
    const t = clampTarget({ x: 999, z: -999 })
    expect(t.x).toBe(HALL_BOUNDS.maxX + 1)
    expect(t.z).toBe(HALL_BOUNDS.minZ - 1)
    expect(clampTarget(INITIAL_TARGET)).toEqual(INITIAL_TARGET)
  })
  it('keeps the distance between the limits', () => {
    expect(clampDist(1)).toBe(CAM_LIMITS.minDist)
    expect(clampDist(1000)).toBe(CAM_LIMITS.maxDist)
    expect(clampDist(CAM_LIMITS.initialDist)).toBe(CAM_LIMITS.initialDist)
  })
  const n = Math.hypot(CAM_DIR.x, CAM_DIR.z)
  const viewGround = { x: -CAM_DIR.x / n, z: -CAM_DIR.z / n } // the way the camera looks, along the ground
  const right = { x: -viewGround.z, z: viewGround.x }
  it('moves the target left when the map is dragged right', () => {
    const d = panDelta(100, 0, 700, 15, 35)
    expect(dot(d, right)).toBeLessThan(0)
    expect(Math.abs(dot(d, viewGround))).toBeLessThan(1e-9)
  })
  it('moves the target away from the camera when the map is dragged down', () => {
    const d = panDelta(0, 100, 700, 15, 35)
    expect(dot(d, viewGround)).toBeGreaterThan(0)
    expect(Math.abs(dot(d, right))).toBeLessThan(1e-9)
  })
  it('does nothing for no drag and moves farther when zoomed out', () => {
    expect(panDelta(0, 0, 700, 15, 35)).toEqual({ x: 0, z: 0 })
    const near = Math.hypot(panDelta(50, 0, 700, 8, 35).x, panDelta(50, 0, 700, 8, 35).z)
    const far = Math.hypot(panDelta(50, 0, 700, 24, 35).x, panDelta(50, 0, 700, 24, 35).z)
    expect(far).toBeGreaterThan(near)
  })
})
