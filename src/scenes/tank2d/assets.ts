import { assetUrl } from '../../data/assets'

export type ImageState = HTMLImageElement | 'loading' | 'failed'

/** Loads pictures from public/assets once and remembers the result, so the draw loop can ask every frame. */
export function createImageCache(urlOf: (file: string) => string = assetUrl): { get(file: string): ImageState } {
  const cache = new Map<string, ImageState>()
  return {
    get(file) {
      const known = cache.get(file)
      if (known) return known
      const img = new Image()
      cache.set(file, 'loading')
      img.onload = () => cache.set(file, img)
      img.onerror = () => cache.set(file, 'failed')
      img.src = urlOf(file)
      return 'loading'
    },
  }
}
