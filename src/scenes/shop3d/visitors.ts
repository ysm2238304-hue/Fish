import { moveToward, type Point2 } from './layout'
import { facingAfter } from './walk'

/** Characters (under public/assets/characters) that walk around the hall as visitors. */
export const VISITOR_FILES: string[] = [
  'customer_collector.webp',
  'customer_dessert.webp',
  'customer_photographer.webp',
  'customer_professor.webp',
  'customer_scaper.webp',
  'visitor_boy.webp',
  'visitor_grandma.webp',
  'visitor_schoolgirl.webp',
  'visitor_tourist.webp',
  'visitor_kid.webp',
  'visitor_worker.webp',
  'visitor_grandpa.webp',
  'visitor_artist.webp',
  'visitor_guide.webp',
  'visitor_diver_fan.webp',
]

/** Places visitors like to stop: in front of each room, by the benches, around the plaza, near the shop. All must be in the open. */
export const VISIT_SPOTS: readonly Point2[] = [
  { x: -6, z: -4.3 },
  { x: 0, z: -4.3 },
  { x: 6, z: -0.9 },
  { x: 3.3, z: -2.4 },
  { x: -3.8, z: 0.6 },
  { x: -1.6, z: 0.6 },
  { x: -3, z: 1.8 },
  { x: 10.4, z: -3.2 },
  { x: 10.4, z: -6.4 },
  { x: 7.9, z: 2.1 }, // snack cart
  { x: 13.4, z: -0.4 }, // photo board
  { x: 1.6, z: 2.1 }, // lobby fountain
  { x: 11.2, z: 0.3 }, // café table
  // the plaza
  { x: 0, z: 10 }, // whale fountain, north side
  { x: 0, z: 14 }, // whale fountain, south side
  { x: -2.3, z: 12 }, // beside the fountain
  { x: 2.3, z: 12 },
  { x: -4.5, z: 8.6 }, // in front of the ocean tunnel
  { x: -4.4, z: 1.2 },
  { x: 11, z: 10 }, // café garden
  { x: 13.2, z: 12.6 },
  { x: 11.6, z: 14.9 }, // picnic table
  { x: 13.4, z: 8.6 },
  { x: 5.4, z: 6.3 }, // the ticket booth
  { x: -6.6, z: 12 }, // the gallery on the west wall
  { x: -5.6, z: 17.1 },
  { x: 1.8, z: 18.6 }, // by the street gap
  { x: 10.0, z: -6.7 }, // in front of the shop counter: where a visitor pays
]

/** Extra places to stop on the east promenade; visitors only go there once the market is open. */
export const MARKET_SPOTS: readonly Point2[] = [
  { x: 15.3, z: 7 }, // first cart
  { x: 15.3, z: 10 }, // goods table
  { x: 15.3, z: 16 }, // second cart
  { x: 17.2, z: 4.5 }, // bench by the sea
  { x: 17.4, z: 9 }, // anchor
  { x: 17.2, z: 14.5 }, // second bench
]

/** Where visitors may stop now (the base spots, and the market's too once it is open). The counter's index is unchanged. */
export function visitSpots(marketOpen: boolean = false): readonly Point2[] {
  return marketOpen ? [...VISIT_SPOTS, ...MARKET_SPOTS] : VISIT_SPOTS
}

/** Index (into VISIT_SPOTS) of the counter. */
export const SHOP_SPOT_INDEX = VISIT_SPOTS.length - 1

/** Where the extra visitors of a rush walk in from (the street gap in the middle of the plaza's south edge), and walk out to. */
export const ENTRANCE: Point2 = { x: 0, z: 20.2 }

/** A rush starts when an order is handed in. */
export const RUSH_MS = 3 * 60_000
/** Extra visitors during a rush. */
export const RUSH_EXTRA = 5

/** Is a rush on? It follows the latest order handed in. */
export function rushActive(orderDoneAt: Record<string, number>, nowMs: number): boolean {
  const last = Math.max(0, ...Object.values(orderDoneAt))
  return last > 0 && nowMs >= last && nowMs < last + RUSH_MS
}

/** A visitor at the counter buys something at most this often (2 coins), and more often and for more in a rush. */
export const SALE_COOLDOWN_MS = 120_000
export const SALE_COOLDOWN_RUSH_MS = 20_000

export function saleDue(nowMs: number, lastSaleMs: number, rush: boolean): boolean {
  return nowMs - lastSaleMs >= (rush ? SALE_COOLDOWN_RUSH_MS : SALE_COOLDOWN_MS)
}

export function saleAmount(rush: boolean): number {
  return rush ? 4 : 2
}

/** Indexes (into VISIT_SPOTS) of the spots in front of a tank: a visitor looking at the fish there may leave a tip. */
export const TIP_SPOT_INDEXES: readonly number[] = [0, 1, 2, 13, 14, 17, 18]
/** One tip at most this often (two coins each, so about 40 coins an hour at most). */
export const TIP_COOLDOWN_MS = 180_000

/** Is a tip allowed now, given when the last one was left? */
export function tipDue(nowMs: number, lastTipMs: number): boolean {
  return nowMs - lastTipMs >= TIP_COOLDOWN_MS
}

/** What a visitor may show above their head when they stop to look. */
export const EMOTES: readonly string[] = ['❤', '🐟', '✨', '😊', '🫧']

export interface Visitor {
  id: string
  file: string
  pos: Point2
  route: Point2[]
  /** How long to keep standing before choosing somewhere new to go. */
  waitMs: number
  /** Metres walked so far (drives the walking bounce). */
  walked: number
  facing: 1 | -1
  moving: boolean
}

export interface VisitorControl {
  /** The waypoints to walk from here to somewhere new; [] when there is no way. */
  choose(from: Point2): Point2[]
  /** How long to stand at the end of a walk. */
  idle(): number
}

export function createVisitor(id: string, file: string, pos: Point2, waitMs: number): Visitor {
  return { id, file, pos: { ...pos }, route: [], waitMs, walked: 0, facing: 1, moving: false }
}

/** Advance one visitor by `dtMs`: stand, pick a destination, walk there, stand again. Returns a new value. */
export function stepVisitor(v: Visitor, dtMs: number, speed: number, ctl: VisitorControl): Visitor {
  const dt = Math.max(0, dtMs)
  if (v.route.length === 0) {
    const waitMs = v.waitMs - dt
    if (waitMs > 0) return { ...v, waitMs, moving: false }
    const route = ctl.choose(v.pos)
    return { ...v, route, waitMs: route.length > 0 ? 0 : 1000, moving: false }
  }
  const step = moveToward(v.pos, v.route[0], speed, dt)
  const dx = step.pos.x - v.pos.x
  const walked = v.walked + Math.hypot(dx, step.pos.z - v.pos.z)
  const facing = facingAfter(v.facing, dx)
  const route = step.arrived ? v.route.slice(1) : v.route
  if (route.length === 0) return { ...v, pos: step.pos, route, walked, facing, moving: false, waitMs: ctl.idle() }
  return { ...v, pos: step.pos, route, walked, facing, moving: dt > 0 }
}
