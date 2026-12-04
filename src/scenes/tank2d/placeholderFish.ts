import type { Species } from '../../data/types'

export function placeholderHue(speciesId: number): number {
  return (speciesId * 47) % 360
}

/** A simple colored fish, used only when a species' sprite image fails to load. */
export function drawPlaceholderFish(
  ctx: CanvasRenderingContext2D,
  species: Species,
  x: number,
  y: number,
  scale: number,
  facing: 1 | -1,
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(facing * scale, scale)
  ctx.fillStyle = `hsl(${placeholderHue(species.id)}, 70%, 65%)`
  ctx.beginPath()
  ctx.ellipse(0, 0, 28, 16, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-24, 0)
  ctx.lineTo(-44, -14)
  ctx.lineTo(-44, 14)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#24445c'
  ctx.beginPath()
  ctx.arc(14, -4, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
