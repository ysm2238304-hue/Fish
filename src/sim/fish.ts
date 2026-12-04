import { SIM_CONFIG } from './config'

export const STAGES = ['egg', 'fry', 'juvenile', 'adult'] as const
export type Stage = (typeof STAGES)[number]

export interface FishState {
  id: string
  speciesId: number
  stage: Stage
  stageElapsedMs: number
  ageMs: number
  satiety: number
  intimacy: number
  sickUntil: number | null
  /** Coins this fish has earned that the player has not collected yet (fractions kept). */
  coinPool: number
}

const NEXT: Record<Exclude<Stage, 'adult'>, Stage> = { egg: 'fry', fry: 'juvenile', juvenile: 'adult' }

export function createFish(id: string, speciesId: number, stage: Stage = 'egg'): FishState {
  return { id, speciesId, stage, stageElapsedMs: 0, ageMs: 0, satiety: 100, intimacy: 0, sickUntil: null, coinPool: 0 }
}

export function tickFish(fish: FishState, elapsedMs: number, now: number): FishState {
  const elapsed = Math.max(0, elapsedMs)
  if (elapsed === 0) return { ...fish }

  let stage = fish.stage
  let stageElapsed = fish.stageElapsedMs
  let left = elapsed
  let eggMs = 0
  while (stage !== 'adult') {
    const need = SIM_CONFIG.stageMs[stage] - stageElapsed
    if (left < need) {
      stageElapsed += left
      if (stage === 'egg') eggMs += left
      break
    }
    left -= need
    if (stage === 'egg') eggMs += need
    stage = NEXT[stage]
    stageElapsed = 0
  }
  if (stage === 'adult') stageElapsed = 0

  const hungerMs = elapsed - eggMs
  const drained = fish.satiety - SIM_CONFIG.satietyDecayPerMs * hungerMs
  const satiety = Math.max(0, Math.round(drained * 1e6) / 1e6)
  const sickUntil = satiety === 0 && fish.sickUntil === null ? now + SIM_CONFIG.sickGraceMs : fish.sickUntil

  return { ...fish, stage, stageElapsedMs: stageElapsed, ageMs: fish.ageMs + elapsed, satiety, sickUntil }
}

export function feed(fish: FishState, amount = 40): FishState {
  return { ...fish, satiety: Math.min(100, fish.satiety + amount), sickUntil: null }
}

export function stageProgress(fish: FishState): number {
  if (fish.stage === 'adult') return 1
  return fish.stageElapsedMs / SIM_CONFIG.stageMs[fish.stage]
}
