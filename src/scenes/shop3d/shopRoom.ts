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
    // ornate pilasters along the north & west walls for boutique depth
    { name: 'pilaster_nw', material: 'wood', shape: 'box', size: [0.26, h, 0.26], at: [minX + 0.13, h / 2, minZ + 0.13] },
    { name: 'pilaster_ne', material: 'wood', shape: 'box', size: [0.22, h, 0.24], at: [SHOP.x + SHOP_ROOM.w / 2 - 0.65, h / 2, minZ + 0.12] },
    { name: 'pilaster_n_mid', material: 'wood', shape: 'box', size: [0.18, h, 0.24], at: [SHOP.x - 0.2, h / 2, minZ + 0.12] },
    // twin glowing porthole windows on the west wall
    { name: 'porthole', material: 'teal_trim', shape: 'ring', size: [0.9, 0.08, 0.07], at: [minX + WALL, 1.85, maxZ - 1.0] },
    { name: 'porthole_north', material: 'teal_trim', shape: 'ring', size: [0.72, 0.08, 0.06], at: [minX + WALL, 1.85, minZ + 1.15] },
    // striped boutique awning & wood fascia along the north wall (keeps south-east camera view clear)
    { name: 'awning_north', material: 'teal_trim', shape: 'box', size: [SHOP_ROOM.w - 0.2, 0.12, 0.72], at: [SHOP.x, h - 0.18, minZ + WALL + 0.36] },
    { name: 'awning_stripe_a', material: 'wall_white', shape: 'box', size: [0.75, 0.13, 0.74], at: [SHOP.x - 1.4, h - 0.175, minZ + WALL + 0.36] },
    { name: 'awning_stripe_b', material: 'wall_white', shape: 'box', size: [0.75, 0.13, 0.74], at: [SHOP.x + 0.0, h - 0.175, minZ + WALL + 0.36] },
    { name: 'awning_stripe_c', material: 'wall_white', shape: 'box', size: [0.75, 0.13, 0.74], at: [SHOP.x + 1.4, h - 0.175, minZ + WALL + 0.36] },
    { name: 'fascia_north', material: 'wood', shape: 'box', size: [SHOP_ROOM.w - 0.12, 0.11, 0.11], at: [SHOP.x, h - 0.12, minZ + WALL + 0.72] },
    // backlit aquarium display shelf alcove on the north wall
    { name: 'shelf_north', material: 'wood', shape: 'box', size: [2.3, 0.09, 0.34], at: [SHOP.x + 0.95, 1.5, minZ + WALL + 0.17] },
    { name: 'shelf_top', material: 'wood', shape: 'box', size: [2.3, 0.08, 0.26], at: [SHOP.x + 0.95, 2.25, minZ + WALL + 0.13] },
    { name: 'shelf_trim', material: 'teal_trim', shape: 'box', size: [2.16, 0.68, 0.04], at: [SHOP.x + 0.95, 1.88, minZ + WALL + 0.03] },
  ]
}

/**
 * The European Glass Conservatory Aquarium Boutique as Three.js meshes.
 * Features slender cream & champagne-gold arched columns, translucent aqua double-tier domed glass roof,
 * golden whale weathervane, navy scalloped trim, central marble-wood island counter with twin glowing
 * cylindrical fish tanks, and warm interior lighting.
 */
export function buildShopRoom(T: typeof THREE_NS, materials: ReadonlyMap<string, THREE_NS.Material>): THREE_NS.Group {
  const group = new T.Group()
  const w = SHOP_ROOM.w
  const d = SHOP_ROOM.d
  const h = SHOP_ROOM.wallH
  const cx = SHOP.x
  const cz = SHOP.z

  // Palette-harmonized materials
  const creamMat = materials.get('wall_white') ?? new T.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.55 })
  const navyMat = materials.get('navy') ?? new T.MeshStandardMaterial({ color: 0x264466, roughness: 0.5 })
  const woodMat = materials.get('wood') ?? new T.MeshStandardMaterial({ color: 0x8f6241, roughness: 0.65 })
  const goldMat = new T.MeshStandardMaterial({ color: 0xe6c373, metalness: 0.48, roughness: 0.28 })
  const marbleMat = new T.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.25, metalness: 0.05 })
  const glassRoofMat = new T.MeshPhysicalMaterial({
    color: 0x7fd8e0,
    transparent: true,
    opacity: 0.42,
    roughness: 0.12,
    metalness: 0.05,
    side: T.DoubleSide,
  })
  const glassWallMat = new T.MeshPhysicalMaterial({
    color: 0xa8e6ec,
    transparent: true,
    opacity: 0.26,
    roughness: 0.1,
    side: T.DoubleSide,
  })
  const waterGlowMat = new T.MeshBasicMaterial({ color: 0x8eeaf5, transparent: true, opacity: 0.62 })
  const bulbMat = new T.MeshBasicMaterial({ color: 0xfff3cc })

  const add = (mesh: THREE_NS.Mesh, x: number, y: number, z: number, cast = true) => {
    mesh.position.set(x, y, z)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }

  // 1. Subtle low-profile stone plinth & mosaic floor inlay (sits flush on lobby/plaza floor)
  add(new T.Mesh(new T.BoxGeometry(w + 0.16, 0.06, d + 0.16), marbleMat), cx, 0.03, cz, false)
  add(new T.Mesh(new T.RingGeometry(0.95, 1.35, 32), new T.MeshBasicMaterial({ color: 0x5ab4c5, side: T.DoubleSide })), cx, 0.065, cz + 0.2, false).rotation.x = -Math.PI / 2

  // 2. Slender cream & champagne-gold perimeter columns (open southeast arches for unobstructed camera)
  const hw = w / 2 - 0.12
  const hd = d / 2 - 0.12
  const colPositions: [number, number][] = [
    [-hw, -hd], [0, -hd], [hw, -hd],
    [-hw, 0], [hw, 0],
    [-hw, hd], [hw, hd],
  ]
  for (const [lx, lz] of colPositions) {
    add(new T.Mesh(new T.CylinderGeometry(0.11, 0.12, h, 14), creamMat), cx + lx, h / 2, cz + lz)
    add(new T.Mesh(new T.CylinderGeometry(0.15, 0.16, 0.18, 14), goldMat), cx + lx, 0.12, cz + lz)
    add(new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.16, 14), goldMat), cx + lx, h - 0.08, cz + lz)
  }

  // 3. Low wainscot + translucent glass panels on the north & west sides only (south & east remain open arches)
  add(new T.Mesh(new T.BoxGeometry(w - 0.24, 0.65, 0.12), navyMat), cx, 0.36, cz - hd)
  add(new T.Mesh(new T.BoxGeometry(w - 0.24, 0.06, 0.16), goldMat), cx, 0.7, cz - hd)
  add(new T.Mesh(new T.BoxGeometry(w - 0.28, h - 0.85, 0.05), glassWallMat), cx, 0.72 + (h - 0.85) / 2, cz - hd, false)

  add(new T.Mesh(new T.BoxGeometry(0.12, 0.65, d - 0.24), navyMat), cx - hw, 0.36, cz)
  add(new T.Mesh(new T.BoxGeometry(0.16, 0.06, d - 0.24), goldMat), cx - hw, 0.7, cz)
  add(new T.Mesh(new T.BoxGeometry(0.05, h - 0.85, d - 0.28), glassWallMat), cx - hw, 0.72 + (h - 0.85) / 2, cz, false)

  // 4. Perimeter upper cornice beam + navy-blue scalloped trim
  const cornice = (sx: number, sz: number, lx: number, lz: number) => {
    add(new T.Mesh(new T.BoxGeometry(sx, 0.18, sz), navyMat), cx + lx, h + 0.05, cz + lz)
    add(new T.Mesh(new T.BoxGeometry(sx + 0.04, 0.06, sz + 0.04), goldMat), cx + lx, h + 0.16, cz + lz)
  }
  cornice(w + 0.1, 0.18, 0, -hd)
  cornice(w + 0.1, 0.18, 0, hd)
  cornice(0.18, d + 0.1, -hw, 0)
  cornice(0.18, d + 0.1, hw, 0)

  // Scalloped navy-blue wave drops along the front south & east eaves
  for (let i = 0; i < 11; i++) {
    const lx = -hw + (i / 10) * (hw * 2)
    const drop = add(new T.Mesh(new T.SphereGeometry(0.14, 10, 8), navyMat), cx + lx, h - 0.06, cz + hd + 0.06, false)
    drop.scale.set(1.2, 0.75, 0.45)
  }
  for (let i = 0; i < 9; i++) {
    const lz = -hd + (i / 8) * (hd * 2)
    const drop = add(new T.Mesh(new T.SphereGeometry(0.14, 10, 8), navyMat), cx + hw + 0.06, h - 0.06, cz + lz, false)
    drop.scale.set(0.45, 0.75, 1.2)
  }

  // 5. Double-tier French curved translucent aqua glass dome roof with champagne-gold ribs
  const lowerDome = add(
    new T.Mesh(new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), glassRoofMat),
    cx, h + 0.14, cz, false,
  )
  lowerDome.scale.set(w * 0.52, 1.05, d * 0.52)

  // Upper clerestory lantern dome
  const lanternRim = add(new T.Mesh(new T.CylinderGeometry(1.1, 1.15, 0.22, 24), creamMat), cx, h + 1.08, cz, false)
  lanternRim.scale.set(1.15, 1, 0.85)
  const upperDome = add(
    new T.Mesh(new T.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), glassRoofMat),
    cx, h + 1.18, cz, false,
  )
  upperDome.scale.set(1.22, 0.65, 0.9)

  // Golden roof ribs curving over the dome
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI
    const rib = add(new T.Mesh(new T.TorusGeometry(1, 0.022, 8, 28, Math.PI), goldMat), cx, h + 0.16, cz, false)
    rib.rotation.y = a
    rib.scale.set(w * 0.5, 1.04, d * 0.5)
  }

  // 6. Golden Whale Weathervane crowning the glass conservatory
  const spireY = h + 1.85
  add(new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.42, 8), goldMat), cx, spireY, cz, false)
  const whaleBody = add(new T.Mesh(new T.SphereGeometry(0.18, 14, 12), goldMat), cx - 0.05, spireY + 0.26, cz, false)
  whaleBody.scale.set(1.65, 0.85, 0.75)
  const whaleTail = add(new T.Mesh(new T.ConeGeometry(0.13, 0.24, 8), goldMat), cx + 0.28, spireY + 0.34, cz, false)
  whaleTail.rotation.z = -0.85

  // 7. Interior boutique island counter (warm wood + white marble top + twin glowing cylindrical fish tanks)
  const counterX = cx - 0.15
  const counterZ = cz + 0.1
  add(new T.Mesh(new T.BoxGeometry(2.1, 0.82, 0.95), woodMat), counterX, 0.44, counterZ)
  add(new T.Mesh(new T.BoxGeometry(2.22, 0.08, 1.08), marbleMat), counterX, 0.88, counterZ)
  add(new T.Mesh(new T.BoxGeometry(2.14, 0.05, 0.99), goldMat), counterX, 0.1, counterZ)

  // Twin glowing cylindrical fish tanks flanking the marble island counter
  for (const tx of [-0.88, 0.88]) {
    add(new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.95, 18), waterGlowMat), counterX + tx, 1.38, counterZ, false)
    add(new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.08, 18), goldMat), counterX + tx, 0.92, counterZ)
    add(new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.08, 18), goldMat), counterX + tx, 1.86, counterZ)
  }

  // Warm interior boutique pendant lanterns & soft golden PointLight
  for (const lx of [-1.2, 1.2]) {
    add(new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.45, 6), goldMat), cx + lx, h - 0.25, cz - 0.4, false)
    add(new T.Mesh(new T.SphereGeometry(0.11, 12, 10), bulbMat), cx + lx, h - 0.5, cz - 0.4, false)
  }
  const warmLight = new T.PointLight(0xffe6b3, 1.9, 9.5, 1.3)
  warmLight.position.set(cx, h - 0.4, cz)
  group.add(warmLight)

  return group
}
