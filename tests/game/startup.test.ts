import { describe, it, expect } from 'vitest'
import { describeStartupError } from '../../src/game/startup'
import { SaveError } from '../../src/storage/types'

describe('describeStartupError', () => {
  it('tells the player a save from a newer version cannot be opened', () => {
    const msg = describeStartupError(new SaveError('too new', 'newer-version'))
    expect(msg).toBe('這份存檔來自較新的版本，無法開啟，請更新遊戲。')
  })

  it('gives a generic message for any other failure without leaking internals', () => {
    const msg = describeStartupError(new Error('TypeError: x is undefined at line 42'))
    expect(msg).toBe('遊戲無法啟動，請重新整理頁面再試一次。')
    expect(describeStartupError('weird')).toBe('遊戲無法啟動，請重新整理頁面再試一次。')
  })
})
