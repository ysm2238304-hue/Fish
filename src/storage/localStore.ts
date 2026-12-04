import { parseSave } from './migrate'
import { SaveError, type SaveData, type SaveStore, type StorageLike } from './types'

export function defaultStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export class LocalSaveStore implements SaveStore {
  constructor(
    private readonly storage: StorageLike | null = defaultStorage(),
    private readonly key = 'fish-save-v1',
  ) {}

  async load(): Promise<SaveData | null> {
    if (!this.storage) return null
    let raw: string | null
    try {
      raw = this.storage.getItem(this.key)
    } catch {
      return null
    }
    if (raw === null) return null
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      this.backup(raw)
      return null
    }
    try {
      return parseSave(parsed)
    } catch (e) {
      if (e instanceof SaveError && e.code === 'newer-version') throw e
      this.backup(raw)
      return null
    }
  }

  async save(data: SaveData): Promise<void> {
    if (!this.storage) throw new SaveError('Local storage is not available', 'storage-unavailable')
    try {
      this.storage.setItem(this.key, JSON.stringify(data))
    } catch {
      throw new SaveError('Could not write the save (storage full or blocked)', 'storage-unavailable')
    }
  }

  async clear(): Promise<void> {
    if (!this.storage) return
    try {
      this.storage.removeItem(this.key)
    } catch {
      throw new SaveError('Could not clear the save', 'storage-unavailable')
    }
  }

  private backup(raw: string): void {
    const base = `${this.key}.corrupt-backup`
    try {
      for (let n = 1; n <= 5; n++) {
        const slot = n === 1 ? base : `${base}.${n}`
        const existing = this.storage?.getItem(slot)
        if (existing === raw) return // this exact value is already backed up
        if (existing == null) {
          this.storage?.setItem(slot, raw)
          return
        }
      }
    } catch {
      // a full or blocked storage cannot hold the backup either; losing it is acceptable
    }
  }
}
