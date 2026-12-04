import { MAX_FURNITURE, furnitureById, type PlacedFurniture } from '../data/furniture'
import type { Zone } from '../data/types'
import type { SaveData } from '../storage/types'
import { EconomyError } from './economy'

/** Where a piece goes: the free-standing position and turn, plus the hanging spot or fish room if it needs one. */
export interface FurnitureSpot {
  x: number
  z: number
  rot: 0 | 1 | 2 | 3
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
  if (!furnitureById(itemId)) throw new EconomyError('not-found')
  if ((save.furnitureStock[itemId] ?? 0) < 1) throw new EconomyError('no-stock')
  if (save.furniture.length >= MAX_FURNITURE) throw new EconomyError('furniture-limit')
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
  const candidate = piece(uid, old.itemId, spot)
  const verdict = check(rest, candidate)
  if (verdict !== 'ok') throw new EconomyError(verdict)
  return { ...save, furniture: save.furniture.map((p) => (p.uid === uid ? candidate : p)) }
}

/** Take a piece out of the hall and back into the stock. */
export function stowFurniture(save: SaveData, uid: string): SaveData {
  const old = save.furniture.find((p) => p.uid === uid)
  if (!old) throw new EconomyError('not-found')
  return withStock({ ...save, furniture: save.furniture.filter((p) => p.uid !== uid) }, old.itemId, 1)
}

/** The charm of everything standing in the hall (not yet capped). */
export function charmOf(save: SaveData): number {
  return save.furniture.reduce((sum, p) => sum + (furnitureById(p.itemId)?.charm ?? 0), 0)
}
