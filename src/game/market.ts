import { MARKET_UNLOCK } from '../data/economy'
import { TUNNEL } from '../data/furniture'
import { ZONES, type Zone } from '../data/types'
import type { SaveData } from '../storage/types'
import { EconomyError } from './economy'
import { starsFor } from './orders'

/** Take the fences down and open the east market (3 stars and 800 coins). */
export function unlockMarket(save: SaveData): SaveData {
  if (save.market) throw new EconomyError('market-open')
  if (starsFor(save.reputation) < MARKET_UNLOCK.stars) throw new EconomyError('need-stars')
  if (save.player.coins < MARKET_UNLOCK.price) throw new EconomyError('poor')
  return { ...save, player: { ...save.player, coins: save.player.coins - MARKET_UNLOCK.price }, market: true }
}

/** Open the ocean tunnel as a fish room of one zone (4 stars and 1500 coins, once). */
export function buyTunnel(save: SaveData, zone: Zone): SaveData {
  if (!(ZONES as readonly string[]).includes(zone)) throw new EconomyError('not-found')
  if (save.tunnel) throw new EconomyError('owned')
  if (starsFor(save.reputation) < TUNNEL.stars) throw new EconomyError('locked')
  if (save.player.coins < TUNNEL.price) throw new EconomyError('poor')
  return { ...save, player: { ...save.player, coins: save.player.coins - TUNNEL.price }, tunnel: zone }
}
