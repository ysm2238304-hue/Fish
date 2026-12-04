import type { Zone } from './types'

export interface FoodItem {
  id: string
  zh: string
  icon: string
  price: number
  /** How much satiety (0-100) one serving restores. */
  satiety: number
  /** Something extra the food does. */
  effect?: FoodEffect
  /** False for foods that can only be made, not bought. */
  forSale?: boolean
  /** True for the everyday foods the auto feeder may use. */
  auto?: boolean
}

export type FoodEffect =
  | { kind: 'grow'; ms: number } // a young fish grows this much faster at once
  | { kind: 'shine'; mult: number; ms: number } // the fish earns more coins for a while
  | { kind: 'pearl'; ms: number } // the fish makes pearls twice as fast for a while
  | { kind: 'vitality' } // every fish of the tank is full

export interface DecorItem {
  id: string
  zh: string
  file: string
  zone: Zone
  price: number
}

export interface MedicineItem {
  id: string
  zh: string
  icon: string
  price: number
  cures: true
}

/** A tool that is bought once and then works by itself. */
export interface GadgetItem {
  id: string
  zh: string
  icon: string
  price: number
  /** What it does, shown in the shop. */
  about: string
  gadget: true
}

export type Item = FoodItem | DecorItem | MedicineItem | GadgetItem

export const MAX_DECOR_PER_ZONE = 12

export const AUTO_FEEDER_ID = 'auto_feeder'
/** The auto feeder gives a serving to any hatched fish below this satiety. */
export const AUTO_FEED_BELOW = 35

export const AUTO_COLLECTOR_ID = 'auto_collector'
export const AUTO_SCRAPER_ID = 'auto_scraper'
/** With the auto scraper a tank never gets dirtier than this (fish keep earning full coins below 70). */
export const AUTO_SCRAPE_CAP = 40

export const GADGETS: readonly GadgetItem[] = [
  { id: AUTO_FEEDER_ID, zh: '自動餵食器', icon: 'icon_food_basic.webp', price: 250, about: '魚餓了會自己從庫存拿飼料吃，先用便宜的', gadget: true },
  { id: AUTO_COLLECTOR_ID, zh: '自動收幣機', icon: 'icon_coin.webp', price: 400, about: '魚賺到的金幣自動進錢包，不用一隻隻摸', gadget: true },
  { id: AUTO_SCRAPER_ID, zh: '自動擦缸機', icon: 'icon_tool_scraper.webp', price: 300, about: '魚缸不會髒到影響產幣', gadget: true },
]

/** Pearls the fish make: the colour follows the tank the fish lives in. */
export interface PearlItem {
  id: string
  zh: string
  icon: string
  zone: Zone
  /** What the shop pays for one. */
  price: number
}

export const PEARLS: readonly PearlItem[] = [
  { id: 'pearl_white', zh: '白珍珠', icon: 'pearl_white.webp', zone: 'freshwater', price: 15 },
  { id: 'pearl_pink', zh: '粉珍珠', icon: 'pearl_pink.webp', zone: 'coral', price: 25 },
  { id: 'pearl_blue', zh: '藍珍珠', icon: 'pearl_blue.webp', zone: 'deepsea', price: 40 },
]

export function pearlIdFor(zone: Zone): string {
  return (PEARLS.find((p) => p.zone === zone) as PearlItem).id
}

export const BOOST_MS = 30 * 60_000

export const FOODS: readonly FoodItem[] = [
  { id: 'food_basic', zh: '普通飼料', icon: 'icon_food_basic.webp', price: 5, satiety: 40, auto: true },
  { id: 'food_shrimp', zh: '速長鮮蝦粒', icon: 'icon_food_shrimp.webp', price: 15, satiety: 80, auto: true, effect: { kind: 'grow', ms: 5 * 60_000 } },
  { id: 'food_sparkle', zh: '增艷亮鱗粉', icon: 'icon_food_sparkle.webp', price: 25, satiety: 40, effect: { kind: 'shine', mult: 1.35, ms: BOOST_MS } },
  { id: 'food_jelly', zh: '親密果凍球', icon: 'icon_food_jelly.webp', price: 25, satiety: 40, effect: { kind: 'pearl', ms: BOOST_MS } },
  { id: 'feed_spotlight', zh: '特展高光特調', icon: 'icon_food_star.webp', price: 0, satiety: 40, forSale: false, effect: { kind: 'shine', mult: 1.5, ms: BOOST_MS } },
  { id: 'feed_vitality', zh: '全館活力特調', icon: 'icon_heart_coin.webp', price: 0, satiety: 100, forSale: false, effect: { kind: 'vitality' } },
]

/** One short line about what a food does, for the shop and the toolbar. */
export function foodAbout(f: FoodItem): string {
  const e = f.effect
  if (!e) return `飽食 +${f.satiety}`
  if (e.kind === 'grow') return `飽食 +${f.satiety}，幼魚馬上長大一截`
  if (e.kind === 'shine') return `飽食 +${f.satiety}，${e.ms / 60_000} 分鐘產幣 ×${e.mult}`
  if (e.kind === 'pearl') return `飽食 +${f.satiety}，${e.ms / 60_000} 分鐘產珠 ×2`
  return '同一個缸的魚全部吃飽'
}

/** Secret mixes: made at the shop from a food and a pearl. */
export interface Recipe {
  id: string
  zh: string
  about: string
  makes: string
  /** Item id to how many are used up. */
  needs: Record<string, number>
}

export const RECIPES: readonly Recipe[] = [
  { id: 'recipe_spotlight', zh: '特展高光特調', about: '一條魚 30 分鐘內產幣 ×1.5（比亮鱗粉更強）', makes: 'feed_spotlight', needs: { food_sparkle: 1, pearl_white: 1 } },
  { id: 'recipe_vitality', zh: '全館活力特調', about: '餵一條魚，同一個缸的魚全部吃飽', makes: 'feed_vitality', needs: { food_jelly: 1, pearl_pink: 1 } },
]

export const MEDICINES: readonly MedicineItem[] = [
  { id: 'potion', zh: '急救藥水', icon: 'icon_tool_potion.webp', price: 20, cures: true },
]

const DECOR_ROWS: ReadonlyArray<readonly [string, string, Zone]> = [
  ['fw_vallisneria', '長葉水草叢', 'freshwater'],
  ['fw_java_fern', '鐵皇冠', 'freshwater'],
  ['fw_ludwigia', '紅寶石水草', 'freshwater'],
  ['fw_anubias', '榕葉椒草', 'freshwater'],
  ['fw_marimo', '綠球藻', 'freshwater'],
  ['fw_water_lettuce', '浮萍水芙蓉', 'freshwater'],
  ['fw_driftwood', '沉木', 'freshwater'],
  ['fw_river_stones', '河石堆', 'freshwater'],
  ['cr_branch_coral', '枝狀珊瑚', 'coral'],
  ['cr_brain_coral', '腦珊瑚', 'coral'],
  ['cr_table_coral', '桌形珊瑚', 'coral'],
  ['cr_sea_fan', '海扇', 'coral'],
  ['cr_anemone', '海葵', 'coral'],
  ['cr_tube_sponge', '管狀海綿', 'coral'],
  ['cr_shells', '貝殼三件組', 'coral'],
  ['cr_reef_rock', '珊瑚礁岩', 'coral'],
  ['ds_tube_worms', '發光管蟲', 'deepsea'],
  ['ds_mushroom_coral', '螢光蘑菇珊瑚', 'deepsea'],
  ['ds_kelp', '海帶', 'deepsea'],
  ['ds_sea_pen', '海筆', 'deepsea'],
  ['ds_vent', '海底熱泉煙囪', 'deepsea'],
  ['ds_lava_rocks', '發光裂紋黑岩', 'deepsea'],
  ['ds_giant_clam', '硨磲貝', 'deepsea'],
  ['ds_crinoid', '發光海百合', 'deepsea'],
]

export const DECOR: readonly DecorItem[] = DECOR_ROWS.map(([key, zh, zone]) => ({
  id: `decor_${key}`,
  zh,
  file: `decor_${key}.webp`,
  zone,
  price: 30,
}))

const BY_ID = new Map<string, Item>([...FOODS, ...MEDICINES, ...GADGETS, ...DECOR].map((i) => [i.id, i]))

export function getItem(id: string): Item | undefined {
  return BY_ID.get(id)
}

export function isFood(item: Item): item is FoodItem {
  return 'satiety' in item
}

export function isDecor(item: Item): item is DecorItem {
  return 'zone' in item
}

export function isMedicine(item: Item): item is MedicineItem {
  return 'cures' in item
}

export function isGadget(item: Item): item is GadgetItem {
  return 'gadget' in item
}
