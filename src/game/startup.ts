import { SaveError } from '../storage/types'

/** A player-facing message for a failure while starting the game. */
export function describeStartupError(e: unknown): string {
  if (e instanceof SaveError && e.code === 'newer-version') {
    return '這份存檔來自較新的版本，無法開啟，請更新遊戲。'
  }
  return '遊戲無法啟動，請重新整理頁面再試一次。'
}
