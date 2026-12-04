import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { createBillboard } from '../../src/scenes/shop3d/billboard'

/** The plane of a billboard, and its vertex heights keyed by the x they sit at. */
function planeOf(root: THREE.Group): THREE.Mesh {
  let found: THREE.Mesh | null = null
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !found) found = o as THREE.Mesh
  })
  return found!
}

describe('Billboard.setBend', () => {
  it('moves the tail end of the picture and leaves the head end where it was', () => {
    const bb = createBillboard(THREE, {})
    const pos = planeOf(bb.root).geometry.getAttribute('position') as THREE.BufferAttribute
    const rest = Array.from({ length: pos.count }, (_, i) => ({ x: pos.getX(i), y: pos.getY(i) }))
    bb.setBend(Math.PI / 2, 0.1)
    let headMoved = 0
    let tailMoved = 0
    for (let i = 0; i < pos.count; i++) {
      const moved = Math.abs(pos.getY(i) - rest[i].y)
      if (rest[i].x > 0.49) headMoved = Math.max(headMoved, moved) // the head faces right
      if (rest[i].x < -0.49) tailMoved = Math.max(tailMoved, moved)
      expect(pos.getX(i)).toBeCloseTo(rest[i].x, 9)
    }
    expect(headMoved).toBeLessThan(1e-9)
    expect(tailMoved).toBeGreaterThan(0.03)
    bb.dispose()
  })
  it('puts the picture straight again with no bend', () => {
    const bb = createBillboard(THREE, {})
    const pos = planeOf(bb.root).geometry.getAttribute('position') as THREE.BufferAttribute
    const rest = Array.from({ length: pos.count }, (_, i) => pos.getY(i))
    bb.setBend(1, 0.1)
    bb.setBend(1, 0)
    for (let i = 0; i < pos.count; i++) expect(pos.getY(i)).toBeCloseTo(rest[i], 9)
    bb.dispose()
  })
  it('a pose can turn the picture part of the way round', () => {
    const bb = createBillboard(THREE, {})
    const plane = planeOf(bb.root)
    bb.setPose({ lift: 0, squash: 1, facing: 1, turn: 0.4 })
    expect(plane.scale.x).toBeCloseTo(0.4, 9) // width 1 before a picture is set
    bb.setPose({ lift: 0, squash: 1, facing: -1 })
    expect(plane.scale.x).toBeCloseTo(-1, 9)
    bb.dispose()
  })
})
