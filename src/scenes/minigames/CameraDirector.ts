import * as THREE from 'three'

export type CameraEasing = 'cubicOut' | 'cubicInOut' | 'spring'

export interface CameraShot {
  id: string
  pos: [number, number, number]
  lookAt: [number, number, number]
  fov: number
  durationMs: number
  easing: CameraEasing
  breathAmp?: number
  shakeAmp?: number
  follow?: { target: THREE.Object3D; weightX: number; weightY: number; weightZ: number }
}

function ease(kind: CameraEasing, t: number): number {
  const x = Math.min(1, Math.max(0, t))
  if (kind === 'cubicOut') return 1 - (1 - x) ** 3
  if (kind === 'cubicInOut') return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
  // spring overshoot
  const c4 = (2 * Math.PI) / 3
  return x === 0 ? 0 : x === 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1
}

/**
 * Shared cinematic camera director for all 4 first-person 3D interactive facilities.
 * Supports smooth FOV/position/lookAt transitions, handheld micro-breathing, impact shake, and target follow.
 */
export class CameraDirector {
  private fromPos = new THREE.Vector3(0, 1.4, 2.2)
  private fromLook = new THREE.Vector3(0, 1.0, 0)
  private fromFov = 42
  private curPos = new THREE.Vector3(0, 1.4, 2.2)
  private curLook = new THREE.Vector3(0, 1.0, 0)
  private curFov = 42
  private shot: CameraShot | null = null
  private elapsedMs = 0
  private clockSec = 0
  private shakeTimer = 0
  private shakeAmp = 0
  private readonly tmpTarget = new THREE.Vector3()

  constructor(private readonly camera: THREE.PerspectiveCamera) {
    this.curPos.copy(camera.position)
    this.curFov = camera.fov
  }

  /** Cut immediately to a shot with no transition. */
  cutTo(shot: CameraShot): void {
    this.shot = shot
    this.elapsedMs = shot.durationMs
    this.curPos.set(...shot.pos)
    this.curLook.set(...shot.lookAt)
    this.curFov = shot.fov
    this.fromPos.copy(this.curPos)
    this.fromLook.copy(this.curLook)
    this.fromFov = this.curFov
    this.applyToCamera(0)
  }

  /** Smoothly transition from current camera pose to `shot`. */
  goTo(shot: CameraShot): void {
    this.fromPos.copy(this.curPos)
    this.fromLook.copy(this.curLook)
    this.fromFov = this.curFov
    this.shot = shot
    this.elapsedMs = 0
    if (shot.shakeAmp && shot.shakeAmp > 0) this.shake(shot.shakeAmp, 0.25)
  }

  /** Trigger a short mechanical impact/ratchet camera micro-shake. */
  shake(amp: number, durationSec = 0.18): void {
    this.shakeAmp = Math.max(this.shakeAmp, amp)
    this.shakeTimer = Math.max(this.shakeTimer, durationSec)
  }

  /** Advance camera animation by dtSec (seconds). */
  update(dtSec: number): void {
    this.clockSec += dtSec
    if (!this.shot) return

    this.elapsedMs += dtSec * 1000
    const dur = Math.max(1, this.shot.durationMs)
    const k = ease(this.shot.easing, this.elapsedMs / dur)

    const targetPos = new THREE.Vector3(...this.shot.pos)
    const targetLook = new THREE.Vector3(...this.shot.lookAt)

    if (this.shot.follow) {
      this.shot.follow.target.getWorldPosition(this.tmpTarget)
      targetPos.x += this.tmpTarget.x * this.shot.follow.weightX
      targetPos.y += this.tmpTarget.y * this.shot.follow.weightY
      targetPos.z += this.tmpTarget.z * this.shot.follow.weightZ
      targetLook.x += this.tmpTarget.x * Math.min(1, this.shot.follow.weightX * 2.2)
      targetLook.z += this.tmpTarget.z * Math.min(1, this.shot.follow.weightZ * 2.2)
    }

    this.curPos.lerpVectors(this.fromPos, targetPos, k)
    this.curLook.lerpVectors(this.fromLook, targetLook, k)
    this.curFov = this.fromFov + (this.shot.fov - this.fromFov) * k

    this.applyToCamera(dtSec)
  }

  private applyToCamera(dtSec: number): void {
    const breath = this.shot?.breathAmp ?? 0.004
    const bx = Math.sin(this.clockSec * 1.15) * breath
    const by = Math.cos(this.clockSec * 0.85) * breath * 0.7

    let sx = 0
    let sy = 0
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dtSec)
      const falloff = this.shakeTimer > 0 ? 1 : 0
      sx = (Math.random() - 0.5) * 2 * this.shakeAmp * falloff
      sy = (Math.random() - 0.5) * 2 * this.shakeAmp * falloff
      if (this.shakeTimer === 0) this.shakeAmp = 0
    }

    this.camera.position.set(this.curPos.x + bx + sx, this.curPos.y + by + sy, this.curPos.z)
    this.camera.lookAt(this.curLook.x + sx * 0.4, this.curLook.y + sy * 0.4, this.curLook.z)
    if (Math.abs(this.camera.fov - this.curFov) > 0.01) {
      this.camera.fov = this.curFov
      this.camera.updateProjectionMatrix()
    }
  }
}
