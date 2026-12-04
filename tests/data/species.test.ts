import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { speciesFromManifest } from '../../scripts/species-from-manifest'
import { SPECIES, getSpecies, speciesByZone, validateSpecies } from '../../src/data/species'
import committed from '../../src/data/species.json'

const root = resolve(fileURLToPath(import.meta.url), '../../..')
const manifest = JSON.parse(readFileSync(resolve(root, 'docs/fish-art/species_manifest_100.json'), 'utf-8'))
const fishDir = resolve(root, 'public/assets/fish')

function count<T>(list: T[], key: (x: T) => string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const x of list) out[key(x)] = (out[key(x)] ?? 0) + 1
  return out
}

function webpSize(file: string): [number, number] {
  const b = readFileSync(file)
  const tag = b.toString('ascii', 12, 16)
  if (tag === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  if (tag === 'VP8L') {
    const v = b.readUInt32LE(21)
    return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]
  }
  if (tag === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
  throw new Error(`not a webp: ${file}`)
}

describe('speciesFromManifest', () => {
  const list = speciesFromManifest(manifest)

  it('reads 100 species with unique ids 1..100', () => {
    expect(list).toHaveLength(100)
    expect(list.map((s) => s.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1))
  })

  it('has the planned zone, kind and animation counts', () => {
    expect(count(list, (s) => s.zone)).toEqual({ freshwater: 35, coral: 35, deepsea: 30 })
    expect(count(list, (s) => s.kind)).toEqual({ original: 56, bred: 24, couple: 20 })
    expect(count(list, (s) => s.anim)).toEqual({ swim: 64, bottom: 16, upright: 10, jelly: 8, glass_stick: 2 })
  })

  it('maps individual species correctly', () => {
    const by = (id: number) => list.find((s) => s.id === id)!
    expect(by(1)).toMatchObject({ zh: '孔雀魚', zone: 'freshwater', kind: 'original', anim: 'swim', file: '001_guppy.webp' })
    expect(by(8).anim).toBe('bottom')
    expect([by(41).anim, by(74).anim]).toEqual(['upright', 'upright'])
    expect([by(54).anim, by(70).anim]).toEqual(['glass_stick', 'glass_stick'])
    expect(by(71).anim).toBe('jelly')
    expect(by(76).anim).toBe('swim')
  })

  it('follows the renames in the delivered manifest', () => {
    const by = (id: number) => list.find((s) => s.id === id)!
    expect(by(12).zh).toBe('黑球魚')
    expect(by(19).file).toBe('019_boesemani_rainbowfish.webp')
    expect(by(72)).toMatchObject({ zh: '太平洋海刺水母', file: '072_pacific_sea_nettle.webp' })
  })

  it('rejects an unknown animation type', () => {
    const bad = JSON.parse(JSON.stringify(manifest))
    bad.items[0].anim_type = 'dance'
    expect(() => speciesFromManifest(bad)).toThrow()
  })

  it('matches the committed src/data/species.json', () => {
    expect(list).toEqual(committed)
  })
})

describe('fish sprite files', () => {
  it('has a sprite for every species and no extras', () => {
    const files = readdirSync(fishDir).filter((f) => f.endsWith('.webp')).sort()
    expect(files).toEqual(SPECIES.map((s) => s.file).sort())
    for (const s of SPECIES) expect(existsSync(resolve(fishDir, s.file))).toBe(true)
  })

  it('has every sprite at 512x512', () => {
    for (const s of SPECIES) expect(webpSize(resolve(fishDir, s.file))).toEqual([512, 512])
  })
})

describe('species lookups', () => {
  it('getSpecies returns a species and throws for an unknown id', () => {
    expect(getSpecies(1).en).toBe('guppy')
    expect(() => getSpecies(999)).toThrow('Unknown species id: 999')
  })

  it('speciesByZone filters by zone', () => {
    expect(speciesByZone('deepsea')).toHaveLength(30)
  })

  it('validateSpecies rejects duplicate ids and bad files', () => {
    const one = SPECIES[0]
    expect(() => validateSpecies([one, one])).toThrow()
    expect(() => validateSpecies([{ ...one, file: 'x.png' }])).toThrow()
    expect(() => validateSpecies('nope')).toThrow()
  })
})
