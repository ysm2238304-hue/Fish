import { describe, expect, it } from 'vitest'
import { PALETTE } from '../../src/data/palette'
import { SHOP } from '../../src/scenes/shop3d/hall'
import { SHOP_ROOM, shopRoomParts } from '../../src/scenes/shop3d/shopRoom'

const room = { minX: SHOP.x - SHOP_ROOM.w / 2, maxX: SHOP.x + SHOP_ROOM.w / 2, minZ: SHOP.z - SHOP_ROOM.d / 2, maxZ: SHOP.z + SHOP_ROOM.d / 2 }
const box = (p: { size: number[]; at: number[] }) => ({
  minX: p.at[0] - p.size[0] / 2, maxX: p.at[0] + p.size[0] / 2,
  minY: p.at[1] - p.size[1] / 2, maxY: p.at[1] + p.size[1] / 2,
  minZ: p.at[2] - p.size[2] / 2, maxZ: p.at[2] + p.size[2] / 2,
})

describe('shop room', () => {
  const parts = shopRoomParts()
  it('is the old room\'s size, centred on the shop spot', () => {
    expect(SHOP_ROOM).toEqual({ w: 5.14, d: 4.14, wallH: 2.88 })
    expect(room.minX).toBeCloseTo(3.43, 2)
    expect(room.maxZ).toBeCloseTo(-4.43, 2)
  })
  it('stays inside the room\'s frame (walls may stand 0.25 m outside it)', () => {
    for (const p of parts) {
      const b = box(p)
      expect(b.minX, p.name).toBeGreaterThanOrEqual(room.minX - 0.25)
      expect(b.maxX, p.name).toBeLessThanOrEqual(room.maxX + 0.25)
      expect(b.minZ, p.name).toBeGreaterThanOrEqual(room.minZ - 0.25)
      expect(b.maxZ, p.name).toBeLessThanOrEqual(room.maxZ + 0.25)
    }
  })
  it('has walls only on the north and west: nothing tall on the south or east side (the camera looks from there)', () => {
    for (const p of parts) {
      const b = box(p)
      if (b.maxY - b.minY < 0.9) continue
      const southFace = b.minZ > room.maxZ - 0.5
      const eastFace = b.minX > room.maxX - 0.5
      expect(southFace || eastFace, p.name).toBe(false)
    }
  })
  it('has no floor of its own (the lobby tile under it is the floor)', () => {
    expect(parts.every((p) => box(p).maxY > 0.5)).toBe(true)
  })
  it('is as tall as the old room and its west wall covers the wall obstacle', () => {
    const tallest = Math.max(...parts.map((p) => box(p).maxY))
    expect(tallest).toBeGreaterThanOrEqual(SHOP_ROOM.wallH)
    expect(tallest).toBeLessThanOrEqual(SHOP_ROOM.wallH + 0.15)
    const west = parts.find((p) => p.name === 'wall_west')!
    const b = box(west)
    expect(b.minX).toBeLessThanOrEqual(SHOP.x - 2.4)
    expect(b.maxX).toBeGreaterThanOrEqual(SHOP.x - 2.7)
  })
  it('uses only palette materials', () => {
    for (const p of parts) expect(PALETTE, `${p.name} ${p.material}`).toContain(p.material)
  })
})
