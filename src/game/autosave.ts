import type { SaveData, SaveStore } from '../storage/types'

export type AutosaveTarget = Pick<Document, 'addEventListener' | 'removeEventListener'> & { visibilityState: string }

export interface AutosaveOptions {
  store: SaveStore
  getSave: (now: number) => SaveData
  intervalMs?: number
  now?: () => number
  target?: AutosaveTarget
  onError?: (e: unknown) => void
  onSaved?: () => void
}

/** Save on a timer and whenever the page is hidden. Returns a function that stops it. */
export function startAutosave(opts: AutosaveOptions): () => void {
  const now = opts.now ?? Date.now
  const onError = opts.onError ?? ((e: unknown) => console.error('Autosave failed', e))
  const target = opts.target ?? (typeof document !== 'undefined' ? document : undefined)

  const saveNow = () => {
    try {
      opts.store
        .save(opts.getSave(now()))
        .then(() => opts.onSaved?.())
        .catch(onError)
    } catch (e) {
      onError(e)
    }
  }
  const onVisibility = () => {
    if (target?.visibilityState === 'hidden') saveNow()
  }

  const timer = setInterval(saveNow, opts.intervalMs ?? 30_000)
  target?.addEventListener('visibilitychange', onVisibility)

  return () => {
    clearInterval(timer)
    target?.removeEventListener('visibilitychange', onVisibility)
  }
}
