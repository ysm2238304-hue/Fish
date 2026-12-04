import { TUNNEL, furnitureById } from '../data/furniture'
import { BASE_DISPLAY_CAP } from '../data/economy'
import type { Zone } from '../data/types'
import type { SaveData } from '../storage/types'

/** A place in the hall where fish are shown: a placed display tank (by uid) with the fish room it belongs to. */
export interface TankSlot {
  uid: string
  zone: Zone
  capacity: number
}

/** The display tank modules standing in the hall now. A tank still in the stock counts for nothing. */
export function tankSlots(save: SaveData): TankSlot[] {
  const out: TankSlot[] = []
  for (const p of save.furniture) {
    const capacity = furnitureById(p.itemId)?.tank?.capacity
    if (capacity && p.zone) out.push({ uid: p.uid, zone: p.zone, capacity })
  }
  if (save.tunnel) out.push({ uid: 'tunnel', zone: save.tunnel, capacity: TUNNEL.capacity })
  return out
}

/** How many fish of a room the hall shows: the base number plus the capacity of every placed tank of that room. */
export function displayCap(save: SaveData, zone: Zone): number {
  return BASE_DISPLAY_CAP[zone] + tankSlots(save).reduce((sum, t) => sum + (t.zone === zone ? t.capacity : 0), 0)
}
