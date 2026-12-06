import * as THREE from 'three'

export interface MeasuredBounds {
  min: THREE.Vector3
  max: THREE.Vector3
  size: THREE.Vector3
  center: THREE.Vector3
}

/** Measure axis-aligned bounding box of an Object3D after updating world matrices. */
export function measureBounds(obj: THREE.Object3D): MeasuredBounds {
  obj.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(obj)
  if (box.isEmpty()) {
    return {
      min: new THREE.Vector3(),
      max: new THREE.Vector3(),
      size: new THREE.Vector3(),
      center: new THREE.Vector3(),
    }
  }
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)
  return { min: box.min.clone(), max: box.max.clone(), size, center }
}

/** Shift obj.position.y so its bounding-box bottom rests flush on targetY (zero float / zero sink). */
export function groundObjectToY(obj: THREE.Object3D, targetY = 0): MeasuredBounds {
  const b = measureBounds(obj)
  if (b.size.y > 0) {
    obj.position.y += targetY - b.min.y
    obj.updateMatrixWorld(true)
  }
  return measureBounds(obj)
}

/** Find a descendant node by exact name (case-insensitive fallback). */
export function findAnchorNode(root: THREE.Object3D, name: string): THREE.Object3D | null {
  const exact = root.getObjectByName(name)
  if (exact) return exact
  const lower = name.toLowerCase()
  let found: THREE.Object3D | null = null
  root.traverse((c) => {
    if (!found && c.name.toLowerCase() === lower) found = c
  })
  return found
}

/**
 * Resolve a named anchor node's position in `root`'s local coordinate space.
 * Falls back to `fallback` if the GLB does not define that node.
 */
export function getNamedAnchorLocal(root: THREE.Object3D, name: string, fallback: THREE.Vector3): THREE.Vector3 {
  const node = findAnchorNode(root, name)
  if (!node) return fallback.clone()
  root.updateMatrixWorld(true)
  const worldPos = new THREE.Vector3()
  node.getWorldPosition(worldPos)
  return root.worldToLocal(worldPos)
}

/**
 * Resolve a named anchor node's exact position in world space.
 * Falls back to transforming `fallback` from `root`'s local space to world space.
 */
export function getNamedAnchorWorld(root: THREE.Object3D, name: string, fallback: THREE.Vector3): THREE.Vector3 {
  root.updateMatrixWorld(true)
  const node = findAnchorNode(root, name)
  if (node) {
    const worldPos = new THREE.Vector3()
    node.getWorldPosition(worldPos)
    return worldPos
  }
  return root.localToWorld(fallback.clone())
}

/** Find the first THREE.Mesh whose name matches `pattern` (case-insensitive substring or regex). */
export function findMeshByName(root: THREE.Object3D, pattern: string | RegExp): THREE.Mesh | null {
  let hit: THREE.Mesh | null = null
  const re = typeof pattern === 'string' ? new RegExp(pattern, 'i') : pattern
  root.traverse((c) => {
    if (!hit && (c as THREE.Mesh).isMesh && re.test(c.name)) {
      hit = c as THREE.Mesh
    }
  })
  return hit
}
