import type { Zone } from '../data/types'
import { SIM_CONFIG } from './config'

/** Every tank gets dirtier with time, up to 100. Returns a new object. */
export function settleDirt(dirt: Record<Zone, number>, elapsedMs: number): Record<Zone, number> {
  const add = SIM_CONFIG.dirtPerMs * Math.max(0, elapsedMs)
  const grow = (v: number) => Math.min(100, Math.round((v + add) * 1e6) / 1e6)
  return { freshwater: grow(dirt.freshwater), coral: grow(dirt.coral), deepsea: grow(dirt.deepsea) }
}
