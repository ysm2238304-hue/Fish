import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { getNamedAnchorLocal, getNamedAnchorWorld, groundObjectToY, findMeshByName } from '../../src/scenes/minigames/anchorUtils'

describe('anchorUtils', () => {
  it('resolves named anchor node in local and world space', () => {
    const root = new THREE.Group()
    root.position.set(2, 1, -1)
    const anchor = new THREE.Object3D()
    anchor.name = 'slot_05'
    anchor.position.set(-0.345, 0.654, 0)
    root.add(anchor)

    const local = getNamedAnchorLocal(root, 'slot_05', new THREE.Vector3())
    expect(local.x).toBeCloseTo(-0.345, 3)
    expect(local.y).toBeCloseTo(0.654, 3)

    const world = getNamedAnchorWorld(root, 'slot_05', new THREE.Vector3())
    expect(world.x).toBeCloseTo(1.655, 3)
    expect(world.y).toBeCloseTo(1.654, 3)
    expect(world.z).toBeCloseTo(-1, 3)
  })

  it('grounds an object flush to targetY', () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 0.4))
    mesh.position.set(0, 1.5, 0)
    const b = groundObjectToY(mesh, 0.5)
    expect(b.min.y).toBeCloseTo(0.5, 3)
  })

  it('finds mesh by name pattern', () => {
    const root = new THREE.Group()
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14))
    canvas.name = 'photo_canvas'
    root.add(canvas)
    expect(findMeshByName(root, 'photo_canvas')).toBe(canvas)
  })
})
