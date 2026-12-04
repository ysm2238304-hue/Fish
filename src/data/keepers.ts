export interface Keeper {
  id: string
  /** The picture under public/assets. The same id will name the 3D model later. */
  file: string
}

export const MAX_NAME_LENGTH = 10

export const KEEPERS: readonly Keeper[] = Array.from({ length: 8 }, (_, i) => {
  const id = `keeper_0${i + 1}`
  return { id, file: `${id}.webp` }
})
