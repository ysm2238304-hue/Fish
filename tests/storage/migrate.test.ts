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
})
