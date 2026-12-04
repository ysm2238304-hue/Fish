import { MARKET_UNLOCK } from '../data/economy'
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
