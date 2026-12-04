import { cropToAspect } from './layout'

/**
 * The photo is 512 x 512. The frame is tilted, so its window is not a plain rectangle: polaroid_hole.png
 * is a mask (made from the frame picture) that is opaque exactly where the window is, and WINDOW is its bounding box.
 */
const FRAME = 512
const WINDOW = { x: 106, y: 65, w: 310, h: 322 }

/** Put the tank picture inside the polaroid frame. Without the frame or mask pictures, return the tank picture itself. */
export function composePolaroid(
  tank: HTMLCanvasElement,
  frame: HTMLImageElement | null,
  mask: HTMLImageElement | null,
): Promise<Blob | null> {
  if (!frame || !mask) return toBlob(tank)
  const out = document.createElement('canvas')
  out.width = FRAME
  out.height = FRAME
  const ctx = out.getContext('2d')
  if (!ctx) return toBlob(tank)
  const c = cropToAspect(tank.width, tank.height, WINDOW.w / WINDOW.h)
  ctx.drawImage(tank, c.sx, c.sy, c.sw, c.sh, WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(mask, 0, 0, FRAME, FRAME)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(frame, 0, 0, FRAME, FRAME)
  return toBlob(out)
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'))
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
