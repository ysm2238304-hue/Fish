import { GROUND_PRICE } from '../data/economy'
import { MAX_FURNITURE, MAX_TANK_MODULES, furnitureById, type PlacedFurniture } from '../data/furniture'
import type { Zone } from '../data/types'
import type { SaveData } from '../storage/types'
import { RETILE_CELLS, RETILE_GROUNDS, cellKey, type Ground } from '../scenes/shop3d/plaza'
import { PLACEMENTS, isEditablePlacement } from '../scenes/shop3d/hall'
import { EconomyError, shownCount } from './economy'
import { displayCap } from './tanks'

/** Where a piece goes: the free-standing position and turn, plus the hanging spot or fish room if it needs one. */
export interface FurnitureSpot {
  x: number
  z: number
  rot: number
  mount?: string
  zone?: Zone
}

/** The placement rules, passed in so this module needs nothing from the 3D scene. */
export type PlaceCheck = (save: SaveData, candidate: PlacedFurniture) => 'ok' | 'blocked' | 'bad-mount'

function withStock(save: SaveData, itemId: string, delta: number): SaveData {
  const furnitureStock = { ...save.furnitureStock }
  const next = (furnitureStock[itemId] ?? 0) + delta
  if (next > 0) furnitureStock[itemId] = next
  else delete furnitureStock[itemId]
  return { ...save, furnitureStock }
}

/** Buy one piece into the stock. */
export function buyFurniture(save: SaveData, itemId: string): SaveData {
  const def = furnitureById(itemId)
  if (!def) throw new EconomyError('not-found')
  if (save.player.coins < def.price) throw new EconomyError('poor')
  const bought = { ...save, player: { ...save.player, coins: save.player.coins - def.price } }
  return withStock(bought, itemId, 1)
}

const piece = (uid: string, itemId: string, spot: FurnitureSpot): PlacedFurniture => ({
  uid,
  itemId,
  x: spot.x,
  z: spot.z,
  rot: spot.rot,
  ...(spot.mount !== undefined ? { mount: spot.mount } : {}),
  ...(spot.zone !== undefined ? { zone: spot.zone } : {}),
})

/** Put a piece from the stock into the hall. */
export function placeFurniture(save: SaveData, itemId: string, spot: FurnitureSpot, uid: string, check: PlaceCheck): SaveData {
  const def = furnitureById(itemId)
  if (!def) throw new EconomyError('not-found')
  if ((save.furnitureStock[itemId] ?? 0) < 1) throw new EconomyError('no-stock')
  if (save.furniture.length >= MAX_FURNITURE) throw new EconomyError('furniture-limit')
  if (def.tank) {
    if (!spot.zone) throw new EconomyError('bad-zone')
    if (save.furniture.filter((p) => furnitureById(p.itemId)?.tank).length >= MAX_TANK_MODULES) throw new EconomyError('tank-limit')
  }
  if (save.furniture.some((p) => p.uid === uid)) throw new EconomyError('blocked')
  const candidate = piece(uid, itemId, spot)
  const verdict = check(save, candidate)
  if (verdict !== 'ok') throw new EconomyError(verdict)
  return { ...withStock(save, itemId, -1), furniture: [...save.furniture, candidate] }
}

/** Move a placed piece. The check sees the hall without the piece, so it never collides with itself. */
export function moveFurniture(save: SaveData, uid: string, spot: FurnitureSpot, check: PlaceCheck): SaveData {
  const old = save.furniture.find((p) => p.uid === uid)
  if (!old) throw new EconomyError('not-found')
  const rest = { ...save, furniture: save.furniture.filter((p) => p.uid !== uid) }
  const candidate = piece(uid, old.itemId, { ...spot, zone: spot.zone ?? old.zone })
  const verdict = check(rest, candidate)
  if (verdict !== 'ok') throw new EconomyError(verdict)
  return { ...save, furniture: save.furniture.map((p) => (p.uid === uid ? candidate : p)) }
}

/** Take a piece out of the hall and back into the stock. */
export function stowFurniture(save: SaveData, uid: string): SaveData {
  const old = save.furniture.find((p) => p.uid === uid)
  if (!old) throw new EconomyError('not-found')
  const out = withStock({ ...save, furniture: save.furniture.filter((p) => p.uid !== uid) }, old.itemId, 1)
  // a tank that fish are shown in cannot be taken away: the room would hold fewer than it shows
  if (old.zone && furnitureById(old.itemId)?.tank && shownCount(out, old.zone) > displayCap(out, old.zone)) throw new EconomyError('cap-in-use')
  return out
}

/** The charm of everything standing in the hall (not yet capped). */
export function charmOf(save: SaveData): number {
  return save.furniture.reduce((sum, p) => sum + (furnitureById(p.itemId)?.charm ?? 0), 0)
}

/** The ground of a plaza cell now: what the player laid, or the cell's original tile. */
export function groundAt(save: SaveData, cell: { x: number; z: number }): Ground {
  const original = RETILE_CELLS.find((c) => c.x === cell.x && c.z === cell.z)?.ground
  return save.ground[cellKey(cell)] ?? original ?? 'wave'
}

/** Lay a new tile on one cell of the plaza for GROUND_PRICE; the same tile again is free and changes nothing. */
export function setGround(save: SaveData, cell: { x: number; z: number }, ground: Ground): SaveData {
  const original = RETILE_CELLS.find((c) => c.x === cell.x && c.z === cell.z)
  if (!original || !(RETILE_GROUNDS as readonly Ground[]).includes(ground)) throw new EconomyError('not-found')
  if (groundAt(save, cell) === ground) return save
  if (save.player.coins < GROUND_PRICE) throw new EconomyError('poor')
  const key = cellKey(cell)
  const next = { ...save.ground }
  if (ground === original.ground) delete next[key]
  else next[key] = ground
  return { ...save, player: { ...save.player, coins: save.player.coins - GROUND_PRICE }, ground: next }
}

/** Sell one piece from the inventory (furnitureStock) for 50% of its shop price. */
export function sellFurniture(save: SaveData, itemId: string): { save: SaveData; refund: number } {
  const def = furnitureById(itemId)
  if (!def) throw new EconomyError('not-found')
  if ((save.furnitureStock[itemId] ?? 0) < 1) throw new EconomyError('no-stock')
  const refund = Math.max(1, Math.floor(def.price * 0.5))
  const next = withStock(save, itemId, -1)
  return {
    save: { ...next, player: { ...next.player, coins: next.player.coins + refund } },
    refund,
  }
}

/**
 * One-time migration: moves all editable default hall props from static PLACEMENTS into `save.furniture`
 * so the player can drag, 360°-rotate, or stow them into the furniture backpack.
 */
export function migrateWorldFurniture(save: SaveData): SaveData {
  if (save.worldMigrated) return save
  const existingUids = new Set(save.furniture.map((p) => p.uid))
  const migrated: PlacedFurniture[] = []
  for (const p of PLACEMENTS) {
    if (!isEditablePlacement(p)) continue
    const uid = `world_${p.id}`
    if (existingUids.has(uid)) continue
    const itemId = p.file.replace(/\.glb$/, '')
    const rawRot = (p.rotY ?? 0) / (Math.PI / 2)
    const rot = ((rawRot % 4) + 4) % 4
    migrated.push({ uid, itemId, x: p.x, z: p.z, rot })
  }
  return {
    ...save,
    worldMigrated: true,
    furniture: [...save.furniture, ...migrated],
  }
}
