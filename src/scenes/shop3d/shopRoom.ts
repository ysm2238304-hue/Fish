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
      // the pane: glowing aqua glass inside the ring
      const light = materials.get('light_aqua') as THREE_NS.MeshStandardMaterial | undefined
      const pane = new T.Mesh(
        new T.CircleGeometry((p.size[0] - tube) / 2, 36),
        new T.MeshBasicMaterial({ color: light?.color ?? 0xbfe3f2, transparent: true, opacity: 0.72 }),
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

  // Ornate aquarium boutique details: champagne-gold arch crown, pearl-shell crest, scalloped valance, backlit alcove & pendant lanterns
  const minZ = SHOP.z - SHOP_ROOM.d / 2
  const h = SHOP_ROOM.wallH
  const goldMat = new T.MeshStandardMaterial({ color: 0xe8c674, metalness: 0.45, roughness: 0.28 })
  const pearlMat = new T.MeshStandardMaterial({ color: 0xfffaf0, emissive: 0xfff0cc, emissiveIntensity: 0.45, roughness: 0.15 })
  const aquaGlowMat = new T.MeshBasicMaterial({ color: 0x9be7f5, transparent: true, opacity: 0.55 })
  const creamMat = materials.get('wall_white') ?? new T.MeshStandardMaterial({ color: 0xf7f4ea })
  const tealMat = materials.get('teal_trim') ?? new T.MeshStandardMaterial({ color: 0x3ea8a8 })

  // 1. Curved champagne-gold arch crown & glowing pearl-shell crest over the north wall
  const arch = new T.Mesh(new T.TorusGeometry(1.55, 0.09, 12, 32, Math.PI), goldMat)
  arch.position.set(SHOP.x, h + 0.04, minZ + WALL / 2)
  group.add(arch)

  const crestBack = new T.Mesh(new T.CircleGeometry(1.48, 28, 0, Math.PI), aquaGlowMat)
  crestBack.position.set(SHOP.x, h + 0.04, minZ + WALL / 2 + 0.02)
  group.add(crestBack)

  // Sculpted shell fan ribs + luminous pearl centerpiece
  for (let i = -3; i <= 3; i++) {
    const rib = new T.Mesh(new T.CylinderGeometry(0.03, 0.06, 0.72, 8), goldMat)
    const angle = i * 0.24
    rib.position.set(SHOP.x + Math.sin(angle) * 0.36, h + 0.38 + Math.cos(angle) * 0.24, minZ + WALL / 2 + 0.08)
    rib.rotation.z = -angle
    group.add(rib)
  }
  const pearl = new T.Mesh(new T.SphereGeometry(0.24, 18, 16), pearlMat)
  pearl.position.set(SHOP.x, h + 0.32, minZ + WALL / 2 + 0.14)
  group.add(pearl)

  // 2. Scalloped wave valance along the front of the north awning
  const scallops = 12
  for (let i = 0; i < scallops; i++) {
    const sx = SHOP.x - 2.2 + (i / (scallops - 1)) * 4.4
    const drop = new T.Mesh(new T.SphereGeometry(0.14, 12, 10), i % 2 === 0 ? tealMat : creamMat)
    drop.scale.set(1.2, 0.85, 0.45)
    drop.position.set(sx, h - 0.25, minZ + WALL + 0.72)
    group.add(drop)
  }

  // 3. Backlit aqua glass panel inside the north display alcove + gold frame bar
  const alcoveGlow = new T.Mesh(new T.PlaneGeometry(2.1, 0.62), aquaGlowMat)
  alcoveGlow.position.set(SHOP.x + 0.95, 1.88, minZ + WALL + 0.06)
  group.add(alcoveGlow)
  const goldBar = new T.Mesh(new T.BoxGeometry(2.34, 0.04, 0.04), goldMat)
  goldBar.position.set(SHOP.x + 0.95, 2.29, minZ + WALL + 0.26)
  group.add(goldBar)

  // 4. Three warm golden boutique pendant lanterns + soft golden light
  const cordMat = new T.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.7 })
  const bulbMat = new T.MeshBasicMaterial({ color: 0xfff3cc })
  for (const lx of [-1.4, 0, 1.4]) {
    const cord = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.34, 8), cordMat)
    cord.position.set(SHOP.x + lx, h - 0.4, minZ + WALL + 0.56)
    group.add(cord)
    const cap = new T.Mesh(new T.ConeGeometry(0.14, 0.1, 14), goldMat)
    cap.position.set(SHOP.x + lx, h - 0.52, minZ + WALL + 0.56)
    group.add(cap)
    const bulb = new T.Mesh(new T.SphereGeometry(0.09, 14, 12), bulbMat)
    bulb.position.set(SHOP.x + lx, h - 0.6, minZ + WALL + 0.56)
    group.add(bulb)
  }
  const warmLight = new T.PointLight(0xffe6b3, 1.8, 8.5, 1.4)
  warmLight.position.set(SHOP.x, h - 0.65, SHOP.z - 0.6)
  group.add(warmLight)

  return group
}
