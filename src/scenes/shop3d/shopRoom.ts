import type * as THREE_NS from 'three'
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
    // interior north-wall storefront canopy + wood fascia + wall display shelf (keeps south-east camera view clear)
    { name: 'awning_north', material: 'teal_trim', shape: 'box', size: [SHOP_ROOM.w - 0.2, 0.12, 0.65], at: [SHOP.x, h - 0.18, minZ + WALL + 0.32] },
    { name: 'fascia_north', material: 'wood', shape: 'box', size: [SHOP_ROOM.w - 0.16, 0.1, 0.1], at: [SHOP.x, h - 0.12, minZ + WALL + 0.65] },
    { name: 'shelf_north', material: 'wood', shape: 'box', size: [2.4, 0.08, 0.32], at: [SHOP.x + 0.4, 1.55, minZ + WALL + 0.16] },
  ]
}

/**
 * The shop room as meshes. Each part takes the material of the same name from `materials` (the hall's walls' own, so
 * the colours match exactly); a missing name falls back to plain grey. Geometry is freed with the scene.
 */
export function buildShopRoom(T: typeof THREE_NS, materials: ReadonlyMap<string, THREE_NS.Material>): THREE_NS.Group {
  const group = new T.Group()
  const grey = new T.MeshStandardMaterial({ color: 0xcccccc })
  for (const p of shopRoomParts()) {
    const material = materials.get(p.material) ?? grey
    let mesh: THREE_NS.Mesh
    if (p.shape === 'ring') {
      const tube = p.size[2]
      mesh = new T.Mesh(new T.TorusGeometry((p.size[0] - tube) / 2, tube / 2, 12, 36), material)
      mesh.rotation.y = Math.PI / 2 // the ring faces east, into the room
      // the pane: pale water-blue glass inside the ring
      const light = materials.get('light_aqua') as THREE_NS.MeshStandardMaterial | undefined
      const pane = new T.Mesh(
        new T.CircleGeometry((p.size[0] - tube) / 2, 36),
        new T.MeshBasicMaterial({ color: light?.color ?? 0xbfe3f2, transparent: true, opacity: 0.6 }),
      )
      pane.rotation.y = Math.PI / 2
      pane.position.set(p.at[0] - 0.02, p.at[1], p.at[2])
      group.add(pane)
    } else {
      mesh = new T.Mesh(new T.BoxGeometry(p.size[0], p.size[1], p.size[2]), material)
    }
    mesh.position.set(p.at[0], p.at[1], p.at[2])
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.name = p.name
    group.add(mesh)
  }
  return group
}
