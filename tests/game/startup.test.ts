import { describe, it, expect } from 'vitest'
import { describeStartupError, describeImportError } from '../../src/game/startup'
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

describe('describeImportError', () => {
  it('explains each way an import can fail in plain Chinese', () => {
    expect(describeImportError(new SaveError('x', 'invalid-code'))).toBe('這不是有效的存檔代碼，請確認有完整複製。')
    expect(describeImportError(new SaveError('x', 'newer-version'))).toBe('這份存檔來自較新的版本，無法匯入，請先更新遊戲。')
    expect(describeImportError(new SaveError('x', 'storage-unavailable'))).toBe('瀏覽器無法儲存，已取消匯入，目前的進度沒有被更動。')
  })

  it('falls back to a generic message for anything else', () => {
    expect(describeImportError(new Error('boom'))).toBe('匯入失敗，目前的進度沒有被更動。')
  })
})
