export interface SaveStatus {
  state: { failed: boolean }
  onError: () => void
  onSaved: () => void
}

/**
 * Tracks whether the last autosave failed. Pass a wrapper such as Vue's `reactive`
 * so the UI can react to changes; writes always go through the wrapped object.
 */
export function createSaveStatus(wrap: <T extends object>(o: T) => T = (o) => o): SaveStatus {
  const state = wrap({ failed: false })
  return {
    state,
    onError: () => {
      state.failed = true
    },
    onSaved: () => {
      state.failed = false
    },
  }
}
