import { describe, it, expect } from 'vitest'
import { createSaveStatus } from '../../src/game/saveStatus'

describe('createSaveStatus', () => {
  it('starts healthy, turns failed on an error and recovers on the next success', () => {
    const status = createSaveStatus()
    expect(status.state.failed).toBe(false)
    status.onError()
    expect(status.state.failed).toBe(true)
    status.onError()
    expect(status.state.failed).toBe(true)
    status.onSaved()
    expect(status.state.failed).toBe(false)
  })

  it('writes through a wrapper such as a reactive proxy', () => {
    const seen: boolean[] = []
    const status = createSaveStatus((o) => new Proxy(o, { set(t, k, v) { seen.push(v as boolean); return Reflect.set(t, k, v) } }))
    status.onError()
    status.onSaved()
    expect(seen).toEqual([true, false])
  })
})
