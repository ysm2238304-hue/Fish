import { settleOffline } from '../sim/offline'
import { decodeSaveCode, encodeSaveCode } from '../storage/saveCode'
import type { SaveStore } from '../storage/types'
import type { Game } from './game'

export function exportSaveCode(game: Game, now: number): string {
  return encodeSaveCode(game.snapshot(now))
}

/**
 * Replace the running game with the one in a save code. The new save is stored first;
 * if the code is bad, too new, or cannot be stored, the running game is left untouched.
 */
export async function importSaveCode(code: string, game: Game, store: SaveStore, now: number): Promise<void> {
  const decoded = decodeSaveCode(code)
  const next = { ...decoded, savedAt: now, fish: settleOffline(decoded.fish, decoded.savedAt, now) }
  await store.save(next)
  game.replace(next, now)
}
