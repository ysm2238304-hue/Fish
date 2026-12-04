import { STAGES, type FishState } from '../sim/fish'
import { SAVE_VERSION, SaveError, type SaveData } from './types'

const corrupt = (why: string) => new SaveError(`Corrupt save: ${why}`, 'corrupt')
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function parseFish(raw: unknown, i: number): FishState {
  if (!isObj(raw)) throw corrupt(`fish[${i}] is not an object`)
  const { id, speciesId, stage, stageElapsedMs, ageMs, satiety, intimacy, sickUntil } = raw
  if (typeof id !== 'string' || !id) throw corrupt(`fish[${i}].id`)
  if (!Number.isInteger(speciesId)) throw corrupt(`fish[${i}].speciesId`)
  if (!(STAGES as readonly unknown[]).includes(stage)) throw corrupt(`fish[${i}].stage`)
  if (![stageElapsedMs, ageMs, satiety, intimacy].every(isNum)) throw corrupt(`fish[${i}] numbers`)
  if (sickUntil !== null && !isNum(sickUntil)) throw corrupt(`fish[${i}].sickUntil`)
  return raw as unknown as FishState
}

/** Validate untrusted data as a save of the current version. */
export function parseSave(raw: unknown): SaveData {
  if (!isObj(raw)) throw corrupt('not an object')
  const { version } = raw
  if (!isNum(version) || !Number.isInteger(version) || version < 1) throw corrupt('version')
  if (version > SAVE_VERSION) {
    throw new SaveError(`Save version ${version} is newer than supported ${SAVE_VERSION}`, 'newer-version')
  }
  if (!isNum(raw.savedAt) || !isNum(raw.openedAt)) throw corrupt('timestamps')
  const player = raw.player
  if (!isObj(player) || typeof player.name !== 'string' || !isNum(player.coins) || !isNum(player.hearts)) {
    throw corrupt('player')
  }
  if (!Array.isArray(raw.fish)) throw corrupt('fish list')
  const ids = new Set<string>()
  raw.fish.forEach((f, i) => {
    const fish = parseFish(f, i)
    if (ids.has(fish.id)) throw corrupt(`fish[${i}].id is a duplicate`)
    ids.add(fish.id)
  })
  return raw as unknown as SaveData
}
