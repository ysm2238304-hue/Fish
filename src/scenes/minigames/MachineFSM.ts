export type MachineState = 'IDLE' | 'COIN_IN' | 'OPERATE' | 'CLIMAX' | 'EJECT' | 'STORE_RESULT'

export const MACHINE_STATE_ORDER: readonly MachineState[] = [
  'IDLE',
  'COIN_IN',
  'OPERATE',
  'CLIMAX',
  'EJECT',
  'STORE_RESULT',
]

export const MACHINE_STATE_LABELS: Record<MachineState, string> = {
  IDLE: '待命進場',
  COIN_IN: '投幣啟動',
  OPERATE: '實機操控',
  CLIMAX: '高潮特寫',
  EJECT: '產物掉出',
  STORE_RESULT: '成果就位',
}

/**
 * 6-stage interactive machine state machine shared across all 4 3D facilities:
 * IDLE -> COIN_IN -> OPERATE -> CLIMAX -> EJECT -> STORE_RESULT -> IDLE
 */
export class MachineFSM {
  private _state: MachineState = 'IDLE'
  private _stateTime = 0
  private readonly listeners = new Set<(next: MachineState, prev: MachineState) => void>()

  get state(): MachineState {
    return this._state
  }

  get stateTime(): number {
    return this._stateTime
  }

  onChange(fn: (next: MachineState, prev: MachineState) => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  transition(next: MachineState): void {
    if (this._state === next) return
    const prev = this._state
    this._state = next
    this._stateTime = 0
    for (const fn of this.listeners) fn(next, prev)
  }

  tick(dtSec: number): void {
    this._stateTime += dtSec
  }

  reset(): void {
    this.transition('IDLE')
  }
}
