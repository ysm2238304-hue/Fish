import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { applyAnimeToonStyle } from '../../src/scenes/shop3d/toonStyle'
import { ensurePlanarXYUVs, computePerpendicularFrontShot } from '../../src/scenes/minigames/anchorUtils'

describe('toonStyle & anchorUtils fixes', () => {
  it('centers outline around minY=0 bounding box without lifting bottom', () => {
    const group = new THREE.Group()
    const geo = new THREE.BoxGeometry(0.4, 0.8, 0.4)
    geo.translate(0, 0.4, 0) // minY = 0, centerY = 0.4
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x55aaff }))
    group.add(mesh)

    applyAnimeToonStyle(THREE, group, { outline: true })
    expect(mesh.children.length).toBe(1)
    const outline = mesh.children[0] as THREE.Mesh
    const box = new THREE.Box3().setFromObject(outline)
    expect(box.min.y).toBeLessThan(0) // symmetrical expansion below y=0
    expect(box.max.y - 0.8).toBeCloseTo(-box.min.y, 3)
  })

  it('skips outline on flat PlaneGeometry meshes to prevent Z-fighting', () => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff }))
    applyAnimeToonStyle(THREE, plane, { outline: true })
    expect(plane.children.length).toBe(0)
  })

  it('generates planar XY UVs when missing and computes perpendicular front shots', () => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 2, 0, 0, 2, 4, 0]), 3))
    const mesh = new THREE.Mesh(geo)
    ensurePlanarXYUVs(mesh)
    const uv = geo.getAttribute('uv')
    expect(uv).toBeDefined()
    expect(uv.getX(0)).toBeCloseTo(0)
    expect(uv.getX(1)).toBeCloseTo(1)
    expect(uv.getY(2)).toBeCloseTo(1)

    const grp = new THREE.Group()
    grp.rotation.y = Math.PI / 2 // local +Z points along +X
    const shot = computePerpendicularFrontShot(grp, new THREE.Vector3(1, 1, 0), 2)
    expect(shot.pos[0]).toBeCloseTo(3, 3)
    expect(shot.pos[2]).toBeCloseTo(0, 3)
  })
})
