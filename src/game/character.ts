import { KEEPERS, MAX_NAME_LENGTH } from '../data/keepers'
import type { SaveData } from '../storage/types'

export class CharacterError extends Error {
  constructor(readonly code: 'bad-name' | 'bad-avatar') {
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
  return { ...save, player: { ...save.player, name: trimmed, avatar: avatarId } }
}

export function describeCharacterError(e: unknown): string {
  if (e instanceof CharacterError) return e.code === 'bad-name' ? `名字要 1 到 ${MAX_NAME_LENGTH} 個字` : '請選一位館長'
  return '發生錯誤，請再試一次'
}
