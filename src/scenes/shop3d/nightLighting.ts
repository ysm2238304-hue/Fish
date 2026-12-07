import type * as THREE_NS from 'three'

type THREE = typeof THREE_NS

export interface LightRecipe {
  /** Material name patterns that represent the actual bulb/lamp shade/glowing core ONLY. */
  bulbMats: RegExp
  /** Optional softer emissive multiplier for translucent shades (e.g. wall_white cloth shade). */
  shadeMats?: RegExp
  /** Optional node ancestor name filter (e.g. lamp_room_and_roof for lighthouses so tower wall_white never glows). */
  onlyUnderNode?: RegExp
  /** Strictly excluded material names (poles, wood frames, cords, bases). */
  excludeMats: RegExp
  /** Light color hex. */
  color: number
  /** PointLight reach distance in metres. */
  distance: number
  /** Max PointLight intensity at full night. */
  intensity: number
  /** Vertical placement as fraction of object Box3 height (0 = bottom, 1 = top). */
  heightRatio: number
  /** Halo sprite radius in metres. */
  haloSize: number
  /** Whether to place a soft warm light pool on the ground beneath the lamp. */
  groundPool?: boolean
}

const EXCLUDE_DEFAULT = /navy|mid_blue|wood|cord|brass|metal|rock|pedestal|cap|frame|dark/i

const RECIPES: Array<{ match: RegExp; recipe: LightRecipe }> = [
  {
    match: /^prop_lamp_post$/,
    recipe: {
      bulbMats: /butter_yellow/i,
      excludeMats: EXCLUDE_DEFAULT,
      color: 0xffd275,
      distance: 7.5,
      intensity: 3.4,
      heightRatio: 0.9,
      haloSize: 0.95,
      groundPool: true,
    },
  },
  {
    match: /^prop_floor_lamp$/,
    recipe: {
      bulbMats: /butter_yellow/i,
      shadeMats: /wall_white/i,
      excludeMats: EXCLUDE_DEFAULT,
      color: 0xffca6b,
      distance: 6.2,
      intensity: 2.8,
      heightRatio: 0.84,
      haloSize: 0.85,
      groundPool: true,
    },
  },
  {
    match: /^deco_wall_lamp$/,
    recipe: {
      bulbMats: /butter_yellow/i,
      shadeMats: /wall_white/i,
      excludeMats: EXCLUDE_DEFAULT,
      color: 0xffd275,
      distance: 5.2,
      intensity: 2.3,
      heightRatio: 0.65,
      haloSize: 0.68,
    },
  },
  {
    match: /^shop_lamp$/,
    recipe: {
      bulbMats: /bulb_glow|bulb_core/i,
      excludeMats: /wood|cord|brass|glass/i,
      color: 0xffdf85,
      distance: 6.5,
      intensity: 2.8,
      heightRatio: 0.32,
      haloSize: 0.72,
    },
  },
  {
    match: /^deepsea_jelly_lamp$/,
    recipe: {
      bulbMats: /btq_screen|ds_aqua|ds_lavender/i,
      excludeMats: /btq_navy|btq_cream/i,
      color: 0xe58cff,
      distance: 6.4,
      intensity: 2.9,
      heightRatio: 0.72,
      haloSize: 0.92,
      groundPool: true,
    },
  },
  {
    match: /^deco_lantern_string$/,
    recipe: {
      bulbMats: /coral_pink|butter_yellow|light_aqua|mint|pale_pink|peach/i,
      excludeMats: EXCLUDE_DEFAULT,
      color: 0xffb878,
      distance: 6.5,
      intensity: 2.6,
      heightRatio: 0.5,
      haloSize: 1.05,
    },
  },
  {
    match: /^prop_lighthouse_(big|mini)$/,
    recipe: {
      bulbMats: /butter_yellow/i,
      onlyUnderNode: /lamp_room/i,
      excludeMats: /rock|navy|wood|wall_white|teal/i,
      color: 0xffe28a,
      distance: 10.0,
      intensity: 4.0,
      heightRatio: 0.86,
      haloSize: 1.35,
      groundPool: true,
    },
  },
  {
    match: /^scene_jelly_arch$/,
    recipe: {
      bulbMats: /btq_screen|ds_lavender|ds_aqua/i,
      onlyUnderNode: /lantern_cores/i,
      excludeMats: /btq_navy|btq_mint|btq_glass/i,
      color: 0xa88bff,
      distance: 8.0,
      intensity: 3.4,
      heightRatio: 0.78,
      haloSize: 1.25,
      groundPool: true,
    },
  },
  {
    match: /^exhibit_seahorse_tank$/,
    recipe: {
      bulbMats: /btq_screen/i,
      excludeMats: EXCLUDE_DEFAULT,
      color: 0x5ce6ff,
      distance: 5.5,
      intensity: 2.4,
      heightRatio: 0.55,
      haloSize: 0.85,
    },
  },
  {
    match: /crystal/,
    recipe: {
      bulbMats: /.+/,
      excludeMats: /rock|wood|navy|dark/i,
      color: 0x62e8ff,
      distance: 5.5,
      intensity: 2.6,
      heightRatio: 0.55,
      haloSize: 0.9,
      groundPool: true,
    },
  },
  {
    match: /^interactive_|^booth_interior_backdrop$/,
    recipe: {
      bulbMats: /marquee|ring|screen|glow|btq_screen/i,
      excludeMats: /navy|wood|dark|base|body/i,
      color: 0xff9ec6,
      distance: 5.0,
      intensity: 2.2,
      heightRatio: 0.88,
      haloSize: 0.8,
    },
  },
]

export function lightRecipeFor(itemId: string): LightRecipe | null {
  for (const r of RECIPES) if (r.match.test(itemId)) return r.recipe
  return null
}

function hasAncestorMatching(obj: THREE_NS.Object3D, pattern: RegExp): boolean {
  let cur: THREE_NS.Object3D | null = obj
  while (cur) {
    if (pattern.test(cur.name)) return true
    cur = cur.parent
  }
  return false
}

function makeRadialGlowTexture(T: THREE, hex: number, alphaPeak = 0.65): THREE_NS.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const r = (hex >> 16) & 255
  const g = (hex >> 8) & 255
  const b = hex & 255
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62)
  grad.addColorStop(0, `rgba(255, 255, 245, ${alphaPeak})`)
  grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${alphaPeak * 0.72})`)
  grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${alphaPeak * 0.22})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

const MAX_POOLED_POINT_LIGHTS = 4

interface LampRig {
  recipe: LightRecipe
  obj: THREE_NS.Object3D
  localY: number
  bulbMats: Array<{ mat: THREE_NS.MeshToonMaterial; weight: number }>
  halo: THREE_NS.Sprite
  haloMat: THREE_NS.SpriteMaterial
  groundPool: THREE_NS.Mesh | null
  poolMat: THREE_NS.MeshBasicMaterial | null
  phase: number
  lit: boolean
  targetIntensity: number
  worldPos: THREE_NS.Vector3
}

/**
 * Manages 3-layer anime night illumination for all lamps & glowing exhibits:
 * 1) Bulb-only emissive materials (never illuminating poles/wood frames)
 * 2) Soft radial glow halo sprite at the exact Box3 bulb height
 * 3) Fixed pool of <= 4 real PointLights assigned to the nearest lit lamps + soft ground light pool disc
 */
export class NightLightController {
  private rigs = new Map<string, LampRig>()
  private lightPool: THREE_NS.PointLight[] = []
  private glowTextures = new Map<number, THREE_NS.CanvasTexture>()
  private poolTextures = new Map<number, THREE_NS.CanvasTexture>()
  private clock = 0

  private ensurePool(T: THREE, scene: THREE_NS.Scene): void {
    if (this.lightPool.length > 0) return
    for (let i = 0; i < MAX_POOLED_POINT_LIGHTS; i++) {
      const pl = new T.PointLight(0xffd275, 0, 7.5, 1.55)
      scene.add(pl)
      this.lightPool.push(pl)
    }
  }

  private getGlowTex(T: THREE, hex: number): THREE_NS.CanvasTexture {
    let tex = this.glowTextures.get(hex)
    if (!tex) {
      tex = makeRadialGlowTexture(T, hex, 0.78)
      this.glowTextures.set(hex, tex)
    }
    return tex
  }

  private getPoolTex(T: THREE, hex: number): THREE_NS.CanvasTexture {
    let tex = this.poolTextures.get(hex)
    if (!tex) {
      tex = makeRadialGlowTexture(T, hex, 0.36)
      this.poolTextures.set(hex, tex)
    }
    return tex
  }

  private ensureRig(T: THREE, uid: string, obj: THREE_NS.Object3D, recipe: LightRecipe): LampRig {
    const existing = this.rigs.get(uid)
    if (existing && existing.obj === obj) return existing
    if (existing) {
      existing.halo.removeFromParent()
      existing.groundPool?.removeFromParent()
      existing.haloMat.dispose()
      existing.poolMat?.dispose()
      this.rigs.delete(uid)
    }

    // 1) Identify ONLY bulb/shade meshes and clone their materials so shared pole materials stay untouched
    const bulbMats: Array<{ mat: THREE_NS.MeshToonMaterial; weight: number }> = []
    obj.traverse((child) => {
      const mesh = child as THREE_NS.Mesh
      if (!mesh.isMesh || !mesh.material || mesh.userData.__toonOutline) return
      if (recipe.onlyUnderNode && !hasAncestorMatching(mesh, recipe.onlyUnderNode)) return

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      let changed = false
      const cloned = mats.map((orig) => {
        const name = orig.name || ''
        if (recipe.excludeMats.test(name)) return orig
        const isBulb = recipe.bulbMats.test(name)
        const isShade = !isBulb && !!recipe.shadeMats && recipe.shadeMats.test(name)
        if (!isBulb && !isShade) return orig
        const copy = orig.clone() as THREE_NS.MeshToonMaterial
        if (copy.emissive) {
          bulbMats.push({ mat: copy, weight: isBulb ? 1.0 : 0.38 })
          changed = true
        }
        return copy
      })
      if (changed) {
        mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0]
      }
    })

    // Measure local Box3 height so halo & pooled PointLight sit precisely at the lamp head
    obj.updateMatrixWorld(true)
    const worldBox = new T.Box3().setFromObject(obj)
    const size = new T.Vector3()
    worldBox.getSize(size)
    const localY = Math.max(0.35, size.y * recipe.heightRatio)

    // 2) Soft radial glow halo sprite at exact bulb height
    const haloMat = new T.SpriteMaterial({
      map: this.getGlowTex(T, recipe.color),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    const halo = new T.Sprite(haloMat)
    halo.position.set(0, localY, 0)
    halo.scale.set(recipe.haloSize, recipe.haloSize, 1)
    halo.raycast = () => {}
    obj.add(halo)

    // 3) Optional soft ground light pool disc directly underneath floor lamps
    let groundPool: THREE_NS.Mesh | null = null
    let poolMat: THREE_NS.MeshBasicMaterial | null = null
    if (recipe.groundPool) {
      poolMat = new T.MeshBasicMaterial({
        map: this.getPoolTex(T, recipe.color),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
      const poolRadius = Math.min(3.4, recipe.distance * 0.42)
      groundPool = new T.Mesh(new T.PlaneGeometry(poolRadius * 2, poolRadius * 2), poolMat)
      groundPool.rotation.x = -Math.PI / 2
      groundPool.position.set(0, 0.035, 0)
      groundPool.raycast = () => {}
      obj.add(groundPool)
    }

    const rig: LampRig = {
      recipe,
      obj,
      localY,
      bulbMats,
      halo,
      haloMat,
      groundPool,
      poolMat,
      phase: (uid.charCodeAt(uid.length - 1) || 0) * 0.7,
      lit: false,
      targetIntensity: 0,
      worldPos: new T.Vector3(obj.position.x, obj.position.y + localY, obj.position.z),
    }
    this.rigs.set(uid, rig)
    return rig
  }

  /** Sync all placed luminous furniture with current nightFactor (0..1) and manual lamp switches. */
  sync(
    T: THREE,
    scene: THREE_NS.Scene,
    placed: ReadonlyArray<{ uid: string; itemId: string }>,
    furnitureMap: Map<string, { obj: THREE_NS.Object3D }>,
    lampStates: Map<string, boolean>,
    nightFactor: number,
    focusX = 0,
    focusZ = 0,
  ): void {
    this.ensurePool(T, scene)
    const isDark = nightFactor > 0.22
    const active = new Set<string>()
    for (const p of placed) {
      const recipe = lightRecipeFor(p.itemId)
      if (!recipe) continue
      const entry = furnitureMap.get(p.uid)
      if (!entry) continue
      active.add(p.uid)
      const rig = this.ensureRig(T, p.uid, entry.obj, recipe)
      const manualOff = lampStates.get(p.uid) === false
      const lit = !manualOff && isDark
      const strength = lit ? Math.min(1, (nightFactor - 0.15) / 0.75) : 0

      for (const b of rig.bulbMats) {
        b.mat.emissive.setHex(lit ? recipe.color : 0x000000)
        b.mat.emissiveIntensity = lit ? (0.45 + strength * 0.95) * b.weight : 0
      }
      rig.lit = lit
      rig.targetIntensity = lit ? recipe.intensity * (0.25 + strength * 0.75) : 0
      rig.worldPos.set(entry.obj.position.x, entry.obj.position.y + rig.localY, entry.obj.position.z)
      rig.haloMat.opacity = lit ? 0.28 + strength * 0.56 : 0
      rig.halo.visible = lit
      if (rig.groundPool && rig.poolMat) {
        rig.groundPool.visible = lit
        rig.poolMat.opacity = lit ? 0.16 + strength * 0.34 : 0
      }
    }

    for (const [uid, rig] of this.rigs) {
      if (!active.has(uid)) {
        rig.halo.removeFromParent()
        rig.groundPool?.removeFromParent()
        rig.haloMat.dispose()
        rig.poolMat?.dispose()
        this.rigs.delete(uid)
      }
    }

    this.updateLightPool(focusX, focusZ)
  }

  /** Assign the fixed pool of <= 4 real PointLights to the closest lit lamps around the camera target. */
  updateLightPool(focusX: number, focusZ: number): void {
    if (this.lightPool.length === 0) return
    const litRigs: Array<{ rig: LampRig; d2: number }> = []
    for (const rig of this.rigs.values()) {
      if (!rig.lit || rig.targetIntensity <= 0) continue
      const dx = rig.worldPos.x - focusX
      const dz = rig.worldPos.z - focusZ
      litRigs.push({ rig, d2: dx * dx + dz * dz })
    }
    litRigs.sort((a, b) => a.d2 - b.d2)
    for (let i = 0; i < this.lightPool.length; i++) {
      const pl = this.lightPool[i]
      const pick = litRigs[i]?.rig
      if (pick) {
        pl.color.setHex(pick.recipe.color)
        pl.distance = pick.recipe.distance
        pl.intensity = pick.targetIntensity
        pl.position.copy(pick.worldPos)
      } else {
        pl.intensity = 0
      }
    }
  }

  /** Subtle warm anime breathing pulse on active lamp halos. */
  tick(dtSec: number): void {
    this.clock += dtSec
    for (const rig of this.rigs.values()) {
      if (!rig.halo.visible) continue
      const pulse = 1 + Math.sin(this.clock * 2.2 + rig.phase) * 0.06
      const s = rig.recipe.haloSize * pulse
      rig.halo.scale.set(s, s, 1)
    }
  }

  dispose(): void {
    for (const pl of this.lightPool) pl.removeFromParent()
    this.lightPool.length = 0
    for (const rig of this.rigs.values()) {
      rig.halo.removeFromParent()
      rig.groundPool?.removeFromParent()
      rig.haloMat.dispose()
      rig.poolMat?.dispose()
    }
    this.rigs.clear()
    for (const t of this.glowTextures.values()) t.dispose()
    for (const t of this.poolTextures.values()) t.dispose()
    this.glowTextures.clear()
    this.poolTextures.clear()
  }
}
