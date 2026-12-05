import type * as THREE_NS from 'three'
import { CAM_DIR } from './hall'
import { bendOffset } from '../swim'

type THREE = typeof THREE_NS

/** Turn that makes a flat picture face the camera's side of the map, and the stretch that undoes looking down at it. */
const GROUND_LEN = Math.hypot(CAM_DIR.x, CAM_DIR.z)
export const BILLBOARD_YAW = Math.atan2(CAM_DIR.x, CAM_DIR.z)
/** Where the picture's right-hand edge points on the floor (its +x axis, turned by the billboard's yaw). */
export const SCREEN_RIGHT = { x: Math.cos(BILLBOARD_YAW), z: -Math.sin(BILLBOARD_YAW) }
export const BILLBOARD_STRETCH = 1 / Math.cos(Math.atan2(CAM_DIR.y, GROUND_LEN))

export interface BillboardOptions {
  /** Colour the picture is multiplied by, to sit in the scene's light. */
  tint?: number
  /** Radius of the soft ground shadow in metres; 0 for none. */
  shadow?: number
}

export interface Billboard {
  /** Put this where the feet are (bottom centre of the picture). */
  root: THREE_NS.Group
  /** Show a picture `heightMetres` tall (before the camera stretch). Stays invisible until this is called. */
  setTexture(tex: THREE_NS.Texture, heightMetres: number, feetInset?: number): void
  /** `lift` metres up, `turn` (-1..1, instead of `facing`) a picture part of the way through turning round, `squash` scales the height, `facing` 1 = picture as drawn, -1 = mirrored, `roll` leans it sideways about the feet (radians), `shadow` scales the floor shadow. */
  setPose(pose: { lift: number; squash: number; facing: 1 | -1; roll?: number; shadow?: number; turn?: number }): void
  /** Beat a fish's tail: the picture faces right, so its left end bends most. `phase` radians, `amp` as a fraction of the height; amp 0 straightens it. */
  setBend(phase: number, amp: number): void
  /** Rotate the upright billboard around Y to match the orbiting camera's azimuth. */
  setYaw?(yaw: number): void
  dispose(): void
}

/**
 * A 2.5D character: an upright flat picture (it only turns around the vertical axis, never tilts back)
 * with a soft shadow on the floor under it.
 */
export function createBillboard(T: THREE, opts: BillboardOptions = {}): Billboard {
  const root = new T.Group()
  const body = new T.Group()
  body.rotation.y = BILLBOARD_YAW
  root.add(body)

  const geo = new T.PlaneGeometry(1, 1, 8, 1) // cut into columns so a fish's tail can bend
  geo.translate(0, 0.5, 0) // bottom edge at the origin
  const rest = Float32Array.from(geo.getAttribute('position').array as ArrayLike<number>)
  const mat = new T.MeshBasicMaterial({ color: opts.tint ?? 0xffffff, transparent: false, alphaTest: 0.5, depthWrite: true, side: T.DoubleSide })
  const plane = new T.Mesh(geo, mat)
  plane.visible = false // until its picture is in, or it would show as a white square
  const lifter = new T.Group()
  lifter.add(plane)
  body.add(lifter)

  let shadowGeo: THREE_NS.BufferGeometry | null = null
  let shadowMat: THREE_NS.MeshBasicMaterial | null = null
  let shadowTex: THREE_NS.Texture | null = null
  let shadowMesh: THREE_NS.Mesh | null = null
  if ((opts.shadow ?? 0) > 0) {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32)
    g.addColorStop(0, 'rgba(0,0,0,0.45)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    shadowTex = new T.CanvasTexture(c)
    shadowGeo = new T.CircleGeometry(opts.shadow!, 24)
    shadowMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    const shadow = new T.Mesh(shadowGeo, shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = 0.012
    shadow.renderOrder = 1
    root.add(shadow)
    shadowMesh = shadow
  }

  let width = 1
  let height = 1
  let facing: 1 | -1 = 1
  let turn: number | undefined
  let squash = 1
  let inset = 0
  const apply = () => {
    plane.scale.set(width * (turn ?? facing), height * BILLBOARD_STRETCH * squash, 1)
    plane.position.y = -inset * plane.scale.y // the feet, not the picture's bottom edge, stand on the floor
  }

  return {
    root,
    setTexture(tex, h, feetInset = 0) {
      inset = feetInset
      const img = tex.image as { width: number; height: number }
      mat.map = tex
      mat.needsUpdate = true
      width = h * (img.width / img.height)
      height = h
      plane.visible = true
      apply()
    },
    setPose(p) {
      lifter.position.y = p.lift
      lifter.rotation.z = p.roll ?? 0
      shadowMesh?.scale.setScalar(p.shadow ?? 1)
      facing = p.facing
      turn = p.turn
      squash = p.squash
      apply()
    },
    setBend(phase, amp) {
      const pos = geo.getAttribute('position') as THREE_NS.BufferAttribute
      for (let i = 0; i < pos.count; i++) pos.setY(i, rest[i * 3 + 1] + bendOffset(0.5 - rest[i * 3], phase, amp))
      pos.needsUpdate = true
    },
    setYaw(yaw) {
      body.rotation.y = yaw
    },
    dispose() {
      geo.dispose()
      mat.dispose()
      shadowGeo?.dispose()
      shadowMat?.dispose()
      shadowTex?.dispose()
    },
  }
}
