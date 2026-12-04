import { describe, it, expect } from 'vitest'
import { parseSave } from '../../src/storage/migrate'
import { SaveError } from '../../src/storage/types'
import { sampleSave } from '../helpers'

function codeOf(fn: () => unknown): string | undefined {
  try { fn() } catch (e) { return (e as SaveError).code }
  return undefined
}

describe('parseSave', () => {
  it('accepts a valid save and returns it unchanged', () => {
    const save = sampleSave()
    expect(parseSave(JSON.parse(JSON.stringify(save)))).toEqual(save)
  })

  it('rejects a save with no fish list as corrupt', () => {
    const { fish: _fish, ...rest } = sampleSave()
    expect(codeOf(() => parseSave(rest))).toBe('corrupt')
  })

  it('rejects non-objects as corrupt', () => {
    for (const v of [null, 'x', 42, [], undefined]) expect(codeOf(() => parseSave(v))).toBe('corrupt')
  })

  it('rejects a fish with an unknown stage or a NaN number as corrupt', () => {
    const badStage = sampleSave()
    ;(badStage.fish[0] as { stage: string }).stage = 'zombie'
    expect(codeOf(() => parseSave(badStage))).toBe('corrupt')
    const badNum = sampleSave()
    badNum.player.coins = Number.NaN
    expect(codeOf(() => parseSave(JSON.parse(JSON.stringify(badNum))))).toBe('corrupt')
  })

  it('rejects two fish sharing the same id as corrupt', () => {
    const dup = sampleSave()
    dup.fish[1] = { ...dup.fish[1], id: dup.fish[0].id }
    expect(codeOf(() => parseSave(dup))).toBe('corrupt')
  })

  it('reports a save from a newer version as newer-version, even if its shape differs', () => {
    expect(codeOf(() => parseSave({ version: 2, somethingNew: true }))).toBe('newer-version')
  })

  it('is a SaveError', () => {
    expect(() => parseSave(null)).toThrow(SaveError)
  })

  describe('fields added after the first release', () => {
    const oldSave = () => {
      const { inventory: _i, decor: _d, dirt: _t, ...rest } = sampleSave()
      return JSON.parse(JSON.stringify({ ...rest, fish: rest.fish.map(({ coinPool: _c, ...f }) => f) }))
    }

    it('fills defaults when an older save lacks them, keeping everything else', () => {
      const parsed = parseSave(oldSave())
      expect(parsed.inventory).toEqual({})
      expect(parsed.decor).toEqual([])
      expect(parsed.dirt).toEqual({ freshwater: 0, coral: 0, deepsea: 0 })
      expect(parsed.fish.map((f) => f.coinPool)).toEqual([0, 0])
      expect(parsed.player).toEqual(sampleSave().player)
      expect(parsed.fish.map((f) => f.id)).toEqual(['f1', 'f2'])
    })

    it('does not modify the object it was given', () => {
      const raw = oldSave()
      parseSave(raw)
      expect(raw.inventory).toBeUndefined()
    })

    it('rejects malformed new fields as corrupt', () => {
      const bad = (patch: Record<string, unknown>) => codeOf(() => parseSave({ ...oldSave(), ...patch }))
      expect(bad({ inventory: { food_basic: -1 } })).toBe('corrupt')
      expect(bad({ inventory: { food_basic: 'x' } })).toBe('corrupt')
      expect(bad({ inventory: [] })).toBe('corrupt')
      expect(bad({ decor: [{ itemId: 'decor_fw_marimo', zone: 'freshwater', x: 0.5, y: 0.5 }] })).toBe('corrupt')
      expect(bad({ decor: [{ uid: 'a', itemId: 'x', zone: 'moon', x: 0.5, y: 0.5 }] })).toBe('corrupt')
      expect(bad({ dirt: { freshwater: 'a', coral: 0, deepsea: 0 } })).toBe('corrupt')
      expect(bad({ dirt: { freshwater: 0, coral: 0 } })).toBe('corrupt')
    })

    it('rejects a fish whose coinPool is not a finite number', () => {
      const raw = oldSave()
      raw.fish[0].coinPool = 'x'
      expect(codeOf(() => parseSave(raw))).toBe('corrupt')
    })
  })

  describe('the avatar', () => {
    it('is null for a save from before characters existed', () => {
      const raw = JSON.parse(JSON.stringify(sampleSave()))
      delete raw.player.avatar
      expect(parseSave(raw).player.avatar).toBeNull()
    })

    it('keeps a valid avatar and rejects one that is not a string or null', () => {
      expect(parseSave(JSON.parse(JSON.stringify(sampleSave()))).player.avatar).toBe('keeper_01')
      const bad = JSON.parse(JSON.stringify(sampleSave()))
      bad.player.avatar = 5
      expect(codeOf(() => parseSave(bad))).toBe('corrupt')
    })
  })
})
