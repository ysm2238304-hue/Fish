import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { KEEPERS, MAX_NAME_LENGTH } from '../../src/data/keepers'

describe('keepers', () => {
  it('offers eight keepers with unique ids', () => {
    expect(KEEPERS).toHaveLength(8)
    expect(new Set(KEEPERS.map((k) => k.id)).size).toBe(8)
    expect(KEEPERS.map((k) => k.id)).toEqual(Array.from({ length: 8 }, (_, i) => `keeper_0${i + 1}`))
  })

  it('has a picture for every keeper', () => {
    for (const k of KEEPERS) expect(existsSync(`public/assets/${k.file}`), k.file).toBe(true)
  })

  it('allows names of up to 10 characters', () => {
    expect(MAX_NAME_LENGTH).toBe(10)
  })
})
