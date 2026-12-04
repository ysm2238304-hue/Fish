import { describe, it, expect } from 'vitest'
import { LocalSaveStore } from '../../src/storage/localStore'
import { SaveError } from '../../src/storage/types'
import { MemStorage, sampleSave } from '../helpers'

const KEY = 'fish-save-v1'

describe('LocalSaveStore', () => {
  it('round-trips a save, reports empty as null, and clears', async () => {
    const store = new LocalSaveStore(new MemStorage())
    expect(await store.load()).toBeNull()
    await store.save(sampleSave())
    expect(await store.load()).toEqual(sampleSave())
    await store.clear()
    expect(await store.load()).toBeNull()
  })

  it('treats a non-JSON save as missing and keeps the bad value in a backup key', async () => {
    const mem = new MemStorage()
    mem.setItem(KEY, '{not json')
    expect(await new LocalSaveStore(mem).load()).toBeNull()
    expect(mem.getItem(`${KEY}.corrupt-backup`)).toBe('{not json')
  })

  it('treats a save with missing fields the same way', async () => {
    const mem = new MemStorage()
    const bad = JSON.stringify({ version: 1, savedAt: 1 })
    mem.setItem(KEY, bad)
    expect(await new LocalSaveStore(mem).load()).toBeNull()
    expect(mem.getItem(`${KEY}.corrupt-backup`)).toBe(bad)
  })

  it('refuses to load a save from a newer version and leaves it untouched', async () => {
    const mem = new MemStorage()
    const newer = JSON.stringify({ ...sampleSave(), version: 2 })
    mem.setItem(KEY, newer)
    await expect(new LocalSaveStore(mem).load()).rejects.toMatchObject({ code: 'newer-version' })
    expect(mem.getItem(KEY)).toBe(newer)
    expect(mem.getItem(`${KEY}.corrupt-backup`)).toBeNull()
  })

  it('rejects save() with storage-unavailable when writing throws (quota full)', async () => {
    const mem = new MemStorage()
    mem.setItem = () => { throw new Error('QuotaExceededError') }
    const err = await new LocalSaveStore(mem).save(sampleSave()).catch((e) => e)
    expect(err).toBeInstanceOf(SaveError)
    expect(err.code).toBe('storage-unavailable')
  })

  it('works without any storage: load is null and save is storage-unavailable', async () => {
    const store = new LocalSaveStore(null)
    expect(await store.load()).toBeNull()
    await expect(store.save(sampleSave())).rejects.toMatchObject({ code: 'storage-unavailable' })
  })

  it('load returns null instead of throwing when reading throws', async () => {
    const mem = new MemStorage()
    mem.getItem = () => { throw new Error('SecurityError') }
    expect(await new LocalSaveStore(mem).load()).toBeNull()
  })
})
