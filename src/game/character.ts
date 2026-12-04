import { KEEPERS, MAX_NAME_LENGTH } from '../data/keepers'
import { outfitsFor } from '../data/outfits'
import { starsFor } from './orders'
import type { SaveData } from '../storage/types'

export class CharacterError extends Error {
  constructor(readonly code: 'bad-name' | 'bad-avatar' | 'bad-outfit' | 'locked-outfit') {
    super(code)
    this.name = 'CharacterError'
  }
}

/** Set the player's name and keeper. The name counts characters (an emoji is one), 1 to 10 after trimming. */
export function createCharacter(save: SaveData, name: string, avatarId: string): SaveData {
  const trimmed = name.trim()
  const length = Array.from(trimmed).length
  if (length < 1 || length > MAX_NAME_LENGTH) throw new CharacterError('bad-name')
  if (!KEEPERS.some((k) => k.id === avatarId)) throw new CharacterError('bad-avatar')
  // a keeper without that outfit goes back to the plain one
  const { outfit, ...rest } = save.player
  const keep = avatarId === save.player.avatar && outfit ? { outfit } : {}
  return { ...save, player: { ...rest, name: trimmed, avatar: avatarId, ...keep } }
}

/** Put on an outfit (null for the plain clothes). It must be one this keeper has, and the hall's stars must be high enough. */
export function setOutfit(save: SaveData, outfitId: string | null): SaveData {
  if (outfitId === null) {
    const { outfit: _off, ...rest } = save.player
    return { ...save, player: rest }
  }
  const outfit = outfitsFor(save.player.avatar).find((o) => o.id === outfitId)
  if (!outfit) throw new CharacterError('bad-outfit')
  if (starsFor(save.reputation) < outfit.minStars) throw new CharacterError('locked-outfit')
  return { ...save, player: { ...save.player, outfit: outfitId } }
}

export function describeCharacterError(e: unknown): string {
  if (e instanceof CharacterError) {
    if (e.code === 'bad-name') return `名字要 1 到 ${MAX_NAME_LENGTH} 個字`
    if (e.code === 'locked-outfit') return '口碑星等還不夠，這套還不能穿'
    if (e.code === 'bad-outfit') return '這位館長沒有這套服裝'
    return '請選一位館長'
  }
  return '發生錯誤，請再試一次'
}
