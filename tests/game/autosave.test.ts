import { describe, it, expect, vi, afterEach } from 'vitest'
import { startAutosave, type AutosaveTarget } from '../../src/game/autosave'
import type { SaveData, SaveStore } from '../../src/storage/types'
import { sampleSave } from '../helpers'

function recorder(fail = false) {
  const saved: SaveData[] = []
  const store: SaveStore = {
    async load() { return null },
    async save(d) {
      if (fail) throw new Error('disk full')
      saved.push(d)
    },
    async clear() {},
  }
  return { saved, store }
}

function fakeTarget() {
  const handlers = new Map<string, () => void>()
  const target = {
    visibilityState: 'visible',
    addEventListener: (type: string, fn: () => void) => { handlers.set(type, fn) },
    removeEventListener: (type: string) => { handlers.delete(type) },
  }
  return { target: target as unknown as AutosaveTarget & { visibilityState: string }, handlers, raw: target }
}

afterEach(() => vi.useRealTimers())

describe('startAutosave', () => {
  it('saves every 30 seconds by default', async () => {
    vi.useFakeTimers()
    const { saved, store } = recorder()
    const t = fakeTarget()
    startAutosave({ store, getSave: () => sampleSave(), target: t.target })
    await vi.advanceTimersByTimeAsync(29_999)
    expect(saved).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(saved).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(30_000)
    expect(saved).toHaveLength(2)
  })

  it('hands the current time to getSave', async () => {
    vi.useFakeTimers()
    const { store } = recorder()
    const getSave = vi.fn(() => sampleSave())
    startAutosave({ store, getSave, now: () => 42, intervalMs: 1000, target: fakeTarget().target })
    await vi.advanceTimersByTimeAsync(1000)
    expect(getSave).toHaveBeenCalledWith(42)
  })

  it('saves right away when the page becomes hidden, but not when it becomes visible', async () => {
    vi.useFakeTimers()
    const { saved, store } = recorder()
    const t = fakeTarget()
    startAutosave({ store, getSave: () => sampleSave(), target: t.target })
    t.raw.visibilityState = 'visible'
    t.handlers.get('visibilitychange')!()
    await vi.advanceTimersByTimeAsync(0)
    expect(saved).toHaveLength(0)
    t.raw.visibilityState = 'hidden'
    t.handlers.get('visibilitychange')!()
    await vi.advanceTimersByTimeAsync(0)
    expect(saved).toHaveLength(1)
  })

  it('stop() cancels the timer and removes the listener', async () => {
    vi.useFakeTimers()
    const { saved, store } = recorder()
    const t = fakeTarget()
    const stop = startAutosave({ store, getSave: () => sampleSave(), target: t.target })
    stop()
    await vi.advanceTimersByTimeAsync(120_000)
    expect(saved).toHaveLength(0)
    expect(t.handlers.size).toBe(0)
  })

  it('reports a failed save to onError once and keeps running', async () => {
    vi.useFakeTimers()
    const { store } = recorder(true)
    const onError = vi.fn()
    startAutosave({ store, getSave: () => sampleSave(), onError, intervalMs: 1000, target: fakeTarget().target })
    await vi.advanceTimersByTimeAsync(1000)
    expect(onError).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1000)
    expect(onError).toHaveBeenCalledTimes(2)
  })

  it('calls onSaved after each successful save and never after a failed one', async () => {
    vi.useFakeTimers()
    const ok = recorder()
    const onSaved = vi.fn()
    startAutosave({ store: ok.store, getSave: () => sampleSave(), onSaved, intervalMs: 1000, target: fakeTarget().target })
    await vi.advanceTimersByTimeAsync(2000)
    expect(onSaved).toHaveBeenCalledTimes(2)

    const bad = recorder(true)
    const onSavedBad = vi.fn()
    startAutosave({ store: bad.store, getSave: () => sampleSave(), onSaved: onSavedBad, onError: () => {}, intervalMs: 1000, target: fakeTarget().target })
    await vi.advanceTimersByTimeAsync(2000)
    expect(onSavedBad).not.toHaveBeenCalled()
  })
})
