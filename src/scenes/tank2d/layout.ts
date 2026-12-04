import type { Zone } from '../../data/types'

export const ZONE_LABELS: Record<Zone, string> = {
  freshwater: '淡水缸',
  coral: '珊瑚礁缸',
  deepsea: '深海缸',
}

/** The background picture for a tank of this shape: wide tanks use the landscape art, tall ones the portrait art. */
export function backgroundFile(zone: Zone, w: number, h: number): string {
  return `bg_${zone}_${w >= h ? 'landscape' : 'portrait'}.webp`
}

/** Scale a picture to cover the whole canvas (like CSS background-size: cover) and centre it. */
export function coverRect(imgW: number, imgH: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const scale = Math.max(w / imgW, h / imgH)
  const dw = imgW * scale
  const dh = imgH * scale
  return { x: (w - dw) / 2, y: (h - dh) / 2, w: dw, h: dh }
}
