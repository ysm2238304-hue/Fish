import { ANIMS, KINDS, ZONES, type Species } from './types'

function isOneOf<T extends string>(set: readonly T[], v: unknown): v is T {
  return typeof v === 'string' && (set as readonly string[]).includes(v)
}

export function validateSpecies(list: unknown): Species[] {
  if (!Array.isArray(list)) throw new Error('Species list must be an array')
  const seen = new Set<number>()
  for (const raw of list) {
    const s = raw as Record<string, unknown>
    if (!s || typeof s !== 'object') throw new Error('Species entry must be an object')
    if (!Number.isInteger(s.id) || (s.id as number) < 1) throw new Error(`Bad species id: ${String(s.id)}`)
    const id = s.id as number
    if (seen.has(id)) throw new Error(`Duplicate species id: ${id}`)
    seen.add(id)
    if (!isOneOf(ZONES, s.zone)) throw new Error(`Species ${id}: bad zone ${String(s.zone)}`)
    if (!isOneOf(KINDS, s.kind)) throw new Error(`Species ${id}: bad kind ${String(s.kind)}`)
    if (!isOneOf(ANIMS, s.anim)) throw new Error(`Species ${id}: bad anim ${String(s.anim)}`)
    if (typeof s.zh !== 'string' || !s.zh) throw new Error(`Species ${id}: missing zh`)
    if (typeof s.en !== 'string' || !s.en) throw new Error(`Species ${id}: missing en`)
    if (typeof s.file !== 'string' || !s.file.endsWith('.webp')) throw new Error(`Species ${id}: file must end with .webp`)
  }
  return list as Species[]
}
