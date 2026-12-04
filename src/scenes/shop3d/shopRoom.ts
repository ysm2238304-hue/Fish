import { SHOP } from './hall'

/** The hall's own material names this room is made of (so it can borrow the real materials from the kit models). */
export type RoomMaterial = 'wall_white' | 'navy' | 'wood' | 'teal_trim'

export interface RoomPart {
  name: string
  material: RoomMaterial
  /** 'box': size is [x, y, z]. 'ring': a round porthole frame in the west wall; size is [diameter, depth along x, tube thickness]. */
  shape: 'box' | 'ring'
  size: [number, number, number]
  /** World position of the part's centre. */
  at: [number, number, number]
}

/** The shop room: the size of the old wooden diorama, so every prop, spot and hotspot inside it keeps its place. */
export const SHOP_ROOM = { w: 5.14, d: 4.14, wallH: 2.88 } as const

const WALL = 0.2 // wall thickness
const BAND = { from: 1.0, to: 1.3 } // the navy band, like the hall's walls
const CAP = 0.08 // the wooden top

/**
 * The north and west walls of the shop (white, with the hall's navy band and wooden top) and a porthole in the west wall.
 * No floor (the lobby tile under it is the floor), and no south or east wall: the camera looks from there.
 */
export function shopRoomParts(): RoomPart[] {
  const minX = SHOP.x - SHOP_ROOM.w / 2
  const minZ = SHOP.z - SHOP_ROOM.d / 2
  const maxZ = SHOP.z + SHOP_ROOM.d / 2
  const h = SHOP_ROOM.wallH
  const northZ = minZ + WALL / 2
  const westX = minX + WALL / 2
  const northLen = SHOP_ROOM.w + WALL // reaches the outer face of the west wall
  const northX = SHOP.x - WALL / 2
  const westLen = SHOP_ROOM.d
  const westZ = SHOP.z
  const band = BAND.to - BAND.from
  return [
    { name: 'wall_north', material: 'wall_white', shape: 'box', size: [northLen, h, WALL], at: [northX, h / 2, northZ] },
    { name: 'wall_west', material: 'wall_white', shape: 'box', size: [WALL, h, westLen], at: [westX, h / 2, westZ] },
    { name: 'band_north', material: 'navy', shape: 'box', size: [northLen + 0.04, band, WALL + 0.04], at: [northX, BAND.from + band / 2, northZ] },
    { name: 'band_west', material: 'navy', shape: 'box', size: [WALL + 0.04, band, westLen + 0.04], at: [westX, BAND.from + band / 2, westZ] },
    { name: 'cap_north', material: 'wood', shape: 'box', size: [northLen + 0.08, CAP, WALL + 0.08], at: [northX, h + CAP / 2, northZ] },
    { name: 'cap_west', material: 'wood', shape: 'box', size: [WALL + 0.08, CAP, westLen + 0.08], at: [westX, h + CAP / 2, westZ] },
    // a round window in the west wall, on its inner face
    { name: 'porthole', material: 'teal_trim', shape: 'ring', size: [0.9, 0.08, 0.07], at: [minX + WALL, 1.85, maxZ - 1.0] },
  ]
}
