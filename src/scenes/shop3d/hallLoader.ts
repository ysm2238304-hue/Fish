import type * as THREE_NS from 'three'
import type { GLTFLoader as GLTFLoaderType } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Placement } from './hall'

type THREE = typeof THREE_NS

/**
 * Load the model files `into` does not have yet. A file that fails is skipped (the hall shows without it) and the
 * rest are kept.
 */
export async function loadMore(
  T: THREE,
  Loader: typeof GLTFLoaderType,
  files: readonly string[],
  urlOf: (file: string) => string,
  into: Map<string, THREE_NS.Object3D>,
): Promise<void> {
  const wanted = [...new Set(files)].filter((f) => !into.has(f))
  const loader = new Loader()
  const settled = await Promise.allSettled(wanted.map((f) => loader.loadAsync(urlOf(f))))
  settled.forEach((r, i) => {
    if (r.status !== 'fulfilled') {
      console.warn(`model ${wanted[i]} failed to load`, r.reason)
      return
    }
    const file = wanted[i]
    const isFlatGround =
      file.startsWith('kit_floor_') ||
      file.startsWith('plaza_tile_') ||
      file.startsWith('kit_path_') ||
      file.startsWith('prop_rug_')
    r.value.scene.traverse((o) => {
      const m = o as THREE_NS.Mesh
      if (!m.isMesh) return
      let canCast = !isFlatGround
      if (canCast && m.geometry) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
        const bb = m.geometry.boundingBox
        if (bb && bb.max.y - bb.min.y < 0.08) canCast = false
      }
      m.castShadow = canCast
      m.receiveShadow = true
      const mats = Array.isArray(m.material) ? m.material : [m.material]
      for (const mat of mats) mat.side = T.FrontSide // the models ship double-sided
    })
    into.set(file, r.value.scene)
  })
}

/** Load every model file. Only when nothing at all loads is an error thrown. */
export async function loadWorld(
  T: THREE,
  Loader: typeof GLTFLoaderType,
  files: readonly string[],
  urlOf: (file: string) => string,
): Promise<Map<string, THREE_NS.Object3D>> {
  const out = new Map<string, THREE_NS.Object3D>()
  await loadMore(T, Loader, files, urlOf, out)
  if (out.size === 0) throw new Error('no hall model could be loaded')
  return out
}

/** A copy of a loaded model standing where `placement` says. Geometry and materials stay shared with `source`. */
export function instantiate(source: THREE_NS.Object3D, placement: Placement): THREE_NS.Object3D {
  const o = source.clone(true)
  o.position.set(placement.x, placement.y ?? 0, placement.z)
  o.rotation.y = placement.rotY ?? 0
  if (placement.scaleY) o.scale.y = placement.scaleY
  if (placement.hide?.length) {
    const hidden = new Set(placement.hide)
    o.traverse((n) => {
      if (hidden.has(n.name)) n.visible = false
    })
  }
  return o
}

/** The water boxes a model declares with empty `water_volume*` nodes (position and scale of a unit cube), in world space. */
export function waterVolumes(T: THREE, root: THREE_NS.Object3D): { name: string; box: THREE_NS.Box3 }[] {
  root.updateMatrixWorld(true)
  const out: { name: string; box: THREE_NS.Box3 }[] = []
  root.traverse((n) => {
    if (!n.name.startsWith('water_volume')) return
    const unit = new T.Box3(new T.Vector3(-0.5, -0.5, -0.5), new T.Vector3(0.5, 0.5, 0.5))
    out.push({ name: n.name, box: unit.applyMatrix4(n.matrixWorld) })
  })
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

/** The named materials of some models, by name; where several share a name the first one wins (so the hall's walls and a new room use the very same material). */
export function materialsByName(roots: Iterable<THREE_NS.Object3D>): Map<string, THREE_NS.Material> {
  const out = new Map<string, THREE_NS.Material>()
  for (const root of roots) {
    root.traverse((o) => {
      const m = o as THREE_NS.Mesh
      if (!m.isMesh) return
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if (mat.name && !out.has(mat.name)) out.set(mat.name, mat)
    })
  }
  return out
}

/** Free the geometry and materials of the loaded sources (clones share them). */
export function disposeWorld(world: Map<string, THREE_NS.Object3D>): void {
  for (const root of world.values()) {
    root.traverse((o) => {
      const m = o as THREE_NS.Mesh
      m.geometry?.dispose()
      const mat = m.material as THREE_NS.Material | THREE_NS.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose()
    })
  }
}
