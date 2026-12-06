import type * as THREE_NS from 'three'

type THREE = typeof THREE_NS

const gradientCache = new WeakMap<THREE, THREE_NS.DataTexture>()

/** 4-band cel-shading gradient map (soft anime palette: bright highlight, clean base, pastel shadow). */
export function getToonGradient(T: THREE): THREE_NS.DataTexture {
  const hit = gradientCache.get(T)
  if (hit) return hit
  // 4x1 RGBA luminance bands
  const data = new Uint8Array([
    152, 152, 168, 255, // cool anime shadow
    202, 204, 214, 255, // mid-shadow
    242, 242, 245, 255, // main lit surface
    255, 255, 255, 255, // crisp highlight
  ])
  const tex = new T.DataTexture(data, 4, 1, T.RGBAFormat)
  tex.minFilter = T.NearestFilter
  tex.magFilter = T.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  gradientCache.set(T, tex)
  return tex
}

function boostAnimeColor(color: THREE_NS.Color): THREE_NS.Color {
  const c = color.clone()
  const hsl = { h: 0, s: 0, l: 0 }
  c.getHSL(hsl)
  // Gently lift saturation & lightness for a vibrant Ghibli/ACNH anime feel
  hsl.s = Math.min(1, hsl.s * 1.12 + (hsl.s > 0.05 ? 0.03 : 0))
  hsl.l = Math.min(0.95, hsl.l * 1.04 + 0.015)
  c.setHSL(hsl.h, hsl.s, hsl.l)
  return c
}

function toToonMaterial(T: THREE, mat: THREE_NS.Material, gradientMap: THREE_NS.DataTexture): THREE_NS.Material {
  if ((mat as { isMeshToonMaterial?: boolean }).isMeshToonMaterial) return mat
  // Keep transparent glass, water, and sprite/shader materials intact so aquariums stay crystal clear
  if (mat.transparent && mat.opacity < 0.88) return mat
  const anyMat = mat as unknown as {
    isMeshStandardMaterial?: boolean
    isMeshPhysicalMaterial?: boolean
    isMeshLambertMaterial?: boolean
    isMeshPhongMaterial?: boolean
    color?: THREE_NS.Color
    map?: THREE_NS.Texture | null
    alphaMap?: THREE_NS.Texture | null
    emissive?: THREE_NS.Color
    emissiveMap?: THREE_NS.Texture | null
    emissiveIntensity?: number
    normalMap?: THREE_NS.Texture | null
    bumpMap?: THREE_NS.Texture | null
    bumpScale?: number
    vertexColors?: boolean
  }
  if (
    !anyMat.isMeshStandardMaterial &&
    !anyMat.isMeshPhysicalMaterial &&
    !anyMat.isMeshLambertMaterial &&
    !anyMat.isMeshPhongMaterial
  ) {
    return mat
  }

  const toon = new T.MeshToonMaterial({
    name: mat.name,
    color: anyMat.color ? boostAnimeColor(anyMat.color) : new T.Color(0xffffff),
    map: anyMat.map ?? null,
    alphaMap: anyMat.alphaMap ?? null,
    emissive: anyMat.emissive ? anyMat.emissive.clone() : new T.Color(0x000000),
    emissiveMap: anyMat.emissiveMap ?? null,
    emissiveIntensity: anyMat.emissiveIntensity ?? 1,
    normalMap: anyMat.normalMap ?? null,
    bumpMap: anyMat.bumpMap ?? null,
    bumpScale: anyMat.bumpScale ?? 1,
    gradientMap,
    transparent: mat.transparent,
    opacity: mat.opacity,
    alphaTest: mat.alphaTest,
    side: mat.side,
    vertexColors: !!anyMat.vertexColors,
    depthWrite: mat.depthWrite,
    depthTest: mat.depthTest,
  })
  return toon
}

export interface ToonOptions {
  /** Add subtle dark-navy anime ink outline on opaque meshes (best for furniture/props, skip for flat floors/walls). */
  outline?: boolean
}

/**
 * Converts all standard/lambert/phong meshes in `root` (buildings, walls, floor tiles, furniture, props)
 * into vibrant cel-shaded anime toon materials. Safe to call multiple times (idempotent).
 */
export function applyAnimeToonStyle(T: THREE, root: THREE_NS.Object3D, opts: ToonOptions = {}): void {
  const gradient = getToonGradient(T)
  const meshes: THREE_NS.Mesh[] = []
  root.traverse((obj) => {
    const m = obj as THREE_NS.Mesh
    if (m.isMesh && !m.userData.__toonOutline && !m.userData.__toonApplied) {
      meshes.push(m)
    }
  })

  for (const mesh of meshes) {
    mesh.userData.__toonApplied = true
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((mat) => toToonMaterial(T, mat, gradient))
    } else if (mesh.material) {
      mesh.material = toToonMaterial(T, mesh.material, gradient)
    }

    if (opts.outline && mesh.geometry) {
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      if (mat && (!mat.transparent || mat.opacity >= 0.92)) {
        const outlineMat = new T.MeshBasicMaterial({
          color: 0x1b3048,
          side: T.BackSide,
          transparent: true,
          opacity: 0.42,
        })
        const outline = new T.Mesh(mesh.geometry, outlineMat)
        outline.userData.__toonOutline = true
        outline.scale.setScalar(1.028)
        outline.raycast = () => {}
        mesh.add(outline)
      }
    }
  }
}
