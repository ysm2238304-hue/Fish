import type { FishState } from '../sim/fish'

export const SAVE_VERSION = 1

export interface SaveData {
  version: number
  savedAt: number
  openedAt: number
  player: { name: string; coins: number; hearts: number }
  fish: FishState[]
}

export type SaveErrorCode = 'corrupt' | 'newer-version' | 'storage-unavailable' | 'invalid-code'

export class SaveError extends Error {
  constructor(message: string, readonly code: SaveErrorCode) {
    super(message)
    this.name = 'SaveError'
  }
}

export interface SaveStore {
  load(): Promise<SaveData | null>
  save(data: SaveData): Promise<void>
  clear(): Promise<void>
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
