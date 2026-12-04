import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { instantiate, loadMore, loadWorld, materialsByName } from '../../src/scenes/shop3d/hallLoader'
import { furniturePlacement } from '../../src/scenes/shop3d/placement'
import { MOUNTS } from '../../src/scenes/shop3d/plaza'

/** A stand-in for GLTFLoader: each file name decides whether it loads (a one-box scene) or fails. */
function fakeLoader(failing: string[], seen: string[] = []): typeof GLTFLoader {
  return class {
    async loadAsync(url: string) {
      seen.push(url)
      if (failing.some((f) => url.endsWith(f))) throw new Error(`no ${url}`)
      const scene = new THREE.Group()
      scene.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()))
      return { scene }
    }
  } as unknown as typeof GLTFLoader
}

describe('furniturePlacement', () => {
  it('stands a floor piece at its spot, turned by rot quarter turns', () => {
    const p = furniturePlacement({ uid: 'u1', itemId: 'prop_bench', x: 2, z: 8, rot: 3 })
    expect(p).toMatchObject({ id: 'u1', file: 'prop_bench.glb', x: 2, z: 8 })
    const o = instantiate(new THREE.Group(), p)
    expect(o.position.x).toBe(2)
    expect(o.position.z).toBe(8)
    expect(o.rotation.y).toBeCloseTo((3 * Math.PI) / 2, 9)
  })
  it('hangs a wall piece on its mount, facing out of the wall', () => {
    const m = MOUNTS[2]
    const p = furniturePlacement({ uid: 'w', itemId: 'deco_ring_buoy', x: 0, z: 0, rot: 0, mount: m.id })
    expect(p).toMatchObject({ x: m.x, y: m.y, z: m.z, rotY: m.rotY })
  })
})

describe('loadMore', () => {
  it('loads the new files into the map, skips a failed one and keeps the others', async () => {
    const into = new Map<string, THREE.Object3D>()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await loadMore(THREE, fakeLoader(['bad.glb']), ['a.glb', 'bad.glb', 'b.glb'], (f) => `/m/${f}`, into)
    warn.mockRestore()
    expect([...into.keys()].sort()).toEqual(['a.glb', 'b.glb'])
  })
  it('does not load a file it already has', async () => {
    const seen: string[] = []
    const first = new THREE.Group()
    const into = new Map<string, THREE.Object3D>([['a.glb', first]])
    await loadMore(THREE, fakeLoader([], seen), ['a.glb', 'b.glb'], (f) => `/m/${f}`, into)
    expect(seen).toEqual(['/m/b.glb'])
    expect(into.get('a.glb')).toBe(first)
  })
  it('turns shadows on and uses front faces, like the hall', async () => {
    const into = new Map<string, THREE.Object3D>()
    await loadMore(THREE, fakeLoader([]), ['a.glb'], (f) => f, into)
    const mesh = into.get('a.glb')!.children[0] as THREE.Mesh
    expect(mesh.castShadow).toBe(true)
    expect((mesh.material as THREE.Material).side).toBe(THREE.FrontSide)
  })
})

describe('loadWorld', () => {
  it('still throws when nothing loads, and not when something does', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await expect(loadWorld(THREE, fakeLoader(['x.glb']), ['x.glb'], (f) => f)).rejects.toThrow()
    await expect(loadWorld(THREE, fakeLoader(['x.glb']), ['x.glb', 'y.glb'], (f) => f)).resolves.toHaveProperty('size', 1)
    warn.mockRestore()
  })
})

describe('materialsByName', () => {
  const named = (name: string) => {
    const m = new THREE.MeshStandardMaterial()
    m.name = name
    return m
  }
  it('collects the named materials of several models, the first of a name winning', () => {
    const a = new THREE.Group()
    const navyA = named('navy')
    a.add(new THREE.Mesh(new THREE.BoxGeometry(), navyA), new THREE.Mesh(new THREE.BoxGeometry(), [named('wood'), named('')]))
    const b = new THREE.Group()
    b.add(new THREE.Mesh(new THREE.BoxGeometry(), named('navy')), new THREE.Mesh(new THREE.BoxGeometry(), named('teal_trim')))
    const out = materialsByName([a, b])
    expect([...out.keys()].sort()).toEqual(['navy', 'teal_trim', 'wood'])
    expect(out.get('navy')).toBe(navyA)
  })
})
