import type { Zone } from './types'

/** floor: free on the 0.5 m grid; rug: flat and walkable; wall: only on a hanging spot of the west wall. */
export type FurnitureKind = 'floor' | 'rug' | 'wall'

export type FurnitureCategory = '庭園' | '室內' | '展示' | '地面' | '牆面' | '展示缸'
export const FURNITURE_CATEGORIES: readonly FurnitureCategory[] = ['庭園', '室內', '展示', '地面', '牆面', '展示缸']

export interface FurnitureDef {
  /** The model's file name without .glb. */
  id: string
  name: string
  /** The file under public/assets/models. */
  file: string
  category: FurnitureCategory
  kind: FurnitureKind
  price: number
  /** 0..4: how much it adds to the hall's charm (the total is capped). */
  charm: number
  /** The floor it covers before turning, in metres. Walkable and wall items have none. */
  footprint?: { w: number; d: number }
  /** How many visitors can sit on it. */
  seats?: number
  /** A display tank: the fish room it adds (P3). */
  tank?: { capacity: number }
}

/** A piece of furniture standing in the hall. */
export interface PlacedFurniture {
  uid: string
  itemId: string
  x: number
  z: number
  /** Quarter turns around the vertical axis. */
  rot: 0 | 1 | 2 | 3
  /** The hanging spot it is on (wall items). */
  mount?: string
  /** The fish room a display tank belongs to. */
  zone?: Zone
}

/** The hall's charm stops counting here, so no pile of furniture can break the economy. */
export const CHARM_CAP = 60

/** The most pieces that may stand in the hall at once. */
export const MAX_FURNITURE = 60

/** The most display tanks (a tank module is a piece of furniture with `tank`) that may stand at once. */
export const MAX_TANK_MODULES = 8

const f = (
  id: string,
  name: string,
  category: FurnitureCategory,
  kind: FurnitureKind,
  price: number,
  charm: number,
  size?: [number, number],
  seats?: number,
  tank?: number,
): FurnitureDef => ({
  id,
  name,
  file: `${id}.glb`,
  category,
  kind,
  price,
  charm,
  ...(size ? { footprint: { w: size[0], d: size[1] } } : {}),
  ...(seats ? { seats } : {}),
  ...(tank ? { tank: { capacity: tank } } : {}),
})

export const FURNITURE: readonly FurnitureDef[] = [
  f('prop_wood_bridge_small', '小木橋', '庭園', 'rug', 300, 3),
  f('prop_fountain_small', '小噴泉', '庭園', 'floor', 260, 4, [1.2, 1.2]),
  f('prop_picnic_table', '野餐桌', '庭園', 'floor', 220, 3, [1.8, 1.4], 4),
  f('prop_fence_2m', '矮柵欄', '庭園', 'floor', 40, 1, [2.0, 0.14]),
  f('prop_path_stones', '踏石', '庭園', 'rug', 40, 1),
  f('prop_barrel_rain', '雨水桶', '庭園', 'floor', 60, 1, [0.67, 0.67]),
  f('prop_tree_round', '圓樹', '庭園', 'floor', 120, 3, [0.5, 0.5]),
  f('prop_bush_round', '灌木', '庭園', 'floor', 70, 1, [1.0, 0.9]),
  f('prop_flower_bed', '花圃', '庭園', 'floor', 110, 2, [2.4, 1.2]),
  f('prop_planter_long', '長花槽', '庭園', 'floor', 90, 2, [2.0, 0.55]),
  f('prop_bookshelf_low', '低書櫃', '室內', 'floor', 150, 2, [1.2, 0.35]),
  f('shop_shelf', '商店貨架', '室內', 'floor', 130, 2, [1.27, 0.48]),
  f('shop_tank_stand', '魚缸架', '室內', 'floor', 100, 1, [1.24, 0.63]),
  f('prop_sofa_two', '雙人沙發', '室內', 'floor', 180, 3, [1.6, 0.77], 2),
  f('prop_side_table', '邊桌', '室內', 'floor', 60, 1, [0.5, 0.5]),
  f('prop_floor_lamp', '立燈', '室內', 'floor', 80, 1, [0.4, 0.4]),
  f('prop_rug_round', '圓地毯', '室內', 'rug', 90, 1),
  f('prop_display_pedestal', '展示台', '展示', 'floor', 120, 2, [0.8, 0.8]),
  f('prop_poster_board', '海報板', '展示', 'floor', 90, 2, [1.2, 0.12]),
  f('prop_anchor_big', '大船錨', '展示', 'floor', 80, 2, [0.94, 0.5]),
  f('prop_treasure_chest', '寶箱', '展示', 'floor', 110, 2, [0.78, 0.55]),
  f('prop_reef_rocks_dry', '礁岩', '展示', 'floor', 130, 2, [1.4, 1.0]),
  f('prop_glow_crystals', '發光水晶', '展示', 'floor', 140, 3, [0.94, 0.88]),
  f('prop_driftwood_log', '浮木', '展示', 'floor', 70, 1, [1.56, 0.44]),
  f('prop_photo_board', '拍照立牌', '展示', 'floor', 160, 3, [1.3, 0.5]),
  f('prop_bench', '長椅', '地面', 'floor', 80, 2, [1.4, 0.48], 2),
  f('prop_cafe_table', '咖啡桌', '地面', 'floor', 90, 2, [0.9, 0.9]),
  f('prop_cafe_chair', '咖啡椅', '地面', 'floor', 40, 1, [0.44, 0.44], 1),
  f('prop_lamp_post', '路燈', '地面', 'floor', 100, 2, [0.4, 0.4]),
  f('prop_trash_bin', '垃圾桶', '地面', 'floor', 30, 0, [0.46, 0.46]),
  f('prop_signpost_arrows', '路標', '地面', 'floor', 60, 1, [0.7, 0.28]),
  f('deco_banner_wave', '波浪橫幅', '牆面', 'wall', 70, 2),
  f('deco_ring_buoy', '救生圈', '牆面', 'wall', 60, 2),
  f('deco_shelf_wall', '壁架', '牆面', 'wall', 80, 1),
  f('prop_tank_mini_desk', '迷你桌缸', '展示缸', 'floor', 200, 2, [0.9, 0.54], undefined, 1),
  f('prop_tank_column', '圓柱立缸', '展示缸', 'floor', 450, 3, [1.0, 1.0], undefined, 2),
  f('prop_tank_island', '中島圓缸', '展示缸', 'floor', 800, 4, [2.0, 2.0], undefined, 3),
  f('prop_tank_wall_long', '長型牆缸', '展示缸', 'floor', 1200, 4, [3.2, 0.84], undefined, 4),
]

const BY_ID = new Map(FURNITURE.map((d) => [d.id, d]))

export function furnitureById(id: string): FurnitureDef | undefined {
  return BY_ID.get(id)
}

/** The ocean tunnel, once bought, is a fish room of its own: it shows 4 more fish of one chosen zone. */
export const TUNNEL = { price: 1500, stars: 4, capacity: 4 } as const
