import type * as THREE_NS from 'three'
import { assetUrl } from '../../data/assets'
import { SPECIES } from '../../data/species'
import type { Zone } from '../../data/types'
import type { Game } from '../../game/game'
import type { Scene } from '../types'
import { HOTSPOTS, cameraDistance, clampToFloor, moveToward, type HotspotAction, type Point2 } from './layout'

type THREE = typeof THREE_NS

/** What the 3D shop needs from the page around it. */
export interface Shop3DHooks {
  /** The keeper reached a hotspot and its action should happen (open the shop, open a tank...). */
  act(action: HotspotAction): void
  /** Show a short message to the player. */
  say(message: string): void
  /** 3D cannot be shown on this device (no WebGL, model failed to load); the page should fall back to 2D. */
  unavailable(): void
}

const FOV = 35
const WALK_SPEED = 1.6 // metres per second
const KEEPER_HEIGHT = 0.95
const PENGUIN_HEIGHT = 0.85
const FISH_PER_TANK = 3
const ZONE_GLASS: Record<Zone, number> = { freshwater: 0x9fe3c0, coral: 0xffb3a7, deepsea: 0x8fb4ff }
const DEFAULT_KEEPER = 'keeper_01'

interface Runtime {
  T: THREE
  renderer: THREE_NS.WebGLRenderer
  scene: THREE_NS.Scene
  camera: THREE_NS.PerspectiveCamera
  raycaster: THREE_NS.Raycaster
  keeper: THREE_NS.Sprite
  hitBoxes: THREE_NS.Mesh[]
  fishLayer: Record<Zone, THREE_NS.Group>
  textures: Map<string, THREE_NS.Texture>
  roomRadius: number
  roomCenter: THREE_NS.Vector3
}

export class Shop3DScene implements Scene {
  readonly id = 'aquarium3d' as const
  private host: HTMLElement | null = null
  private rt: Runtime | null = null
  private observer: ResizeObserver | null = null
  private raf = 0
  private running = false
  private disposed = false
  private lastTime = 0
  private clock = 0
  private pos: Point2 = { x: 0.4, z: 0.4 }
  private target: Point2 | null = null
  private pending: HotspotAction | null = null
  private avatarShown: string | null = null
  private fishSignature = ''
  private lastSync = 0
  private fishSprites: { sprite: THREE_NS.Sprite; baseX: number; baseY: number; phase: number }[] = []

  constructor(
    private readonly game: Game,
    private readonly hooks: Shop3DHooks,
  ) {}

  mount(container: HTMLElement): void {
    const host = document.createElement('div')
    host.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden'
    container.appendChild(host)
    this.host = host
    void this.init().catch((e) => this.fail(e))
  }

  start(): void {
    this.running = true
    this.kick()
  }

  stop(): void {
    this.running = false
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  unmount(): void {
    this.disposed = true
    this.stop()
    this.observer?.disconnect()
    this.observer = null
    const rt = this.rt
    this.rt = null
    if (rt) {
      rt.renderer.domElement.removeEventListener('pointerdown', this.onPointer)
      rt.scene.traverse((o) => {
        const m = o as THREE_NS.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE_NS.Material | THREE_NS.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
        else mat?.dispose()
      })
      rt.textures.forEach((t) => t.dispose())
      rt.renderer.dispose()
      rt.renderer.forceContextLoss()
      rt.renderer.domElement.remove()
    }
    this.host?.remove()
    this.host = null
    this.fishSprites = []
  }

  private fail(e: unknown): void {
    if (this.disposed) return
    console.warn('3D shop unavailable', e)
    if (this.host) {
      this.host.textContent = '這個裝置無法顯示 3D 畫面，先用 2D 魚缸吧。'
      this.host.style.cssText += ';display:flex;align-items:center;justify-content:center;color:var(--ink);text-align:center;padding:24px'
    }
    this.hooks.say('這個裝置無法顯示 3D 畫面')
    this.hooks.unavailable()
  }

  private async init(): Promise<void> {
    const [T, { GLTFLoader }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
    ])
    if (this.disposed || !this.host) return

    const loader = new GLTFLoader()
    const load = async (file: string) => {
      const gltf = await loader.loadAsync(assetUrl(`models/${file}`))
      gltf.scene.traverse((o) => {
        const m = o as THREE_NS.Mesh
        if (!m.isMesh) return
        m.castShadow = true
        m.receiveShadow = true
        const mats = Array.isArray(m.material) ? m.material : [m.material]
        for (const mat of mats) mat.side = T.FrontSide // the models ship double-sided
      })
      return gltf.scene
    }
    const [room, counter] = await Promise.all([load('shop_room_diorama.glb'), load('shop_counter.glb')])
    if (this.disposed || !this.host) return // unmounted while the models loaded: nothing was allocated yet

    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    const canvas = renderer.domElement
    canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'
    this.host.appendChild(canvas)

    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 60)
    scene.add(new T.HemisphereLight(0xffffff, 0xcfc2b0, 1.6))
    const sun = new T.DirectionalLight(0xffffff, 2.2)
    sun.position.set(3, 6, 4)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.bias = -0.0005
    sun.shadow.normalBias = 0.03
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 })
    scene.add(sun)

    const textures = new Map<string, THREE_NS.Texture>()
    const rt: Runtime = {
      T, renderer, scene, camera,
      raycaster: new T.Raycaster(),
      keeper: Object.assign(new T.Sprite(), { visible: false }),
      hitBoxes: [],
      fishLayer: { freshwater: new T.Group(), coral: new T.Group(), deepsea: new T.Group() },
      textures,
      roomRadius: 3.6,
      roomCenter: new T.Vector3(0, 1.2, 0),
    }

    scene.add(room)
    const box = new T.Box3().setFromObject(room)
    const sphere = box.getBoundingSphere(new T.Sphere())
    rt.roomCenter.copy(sphere.center)
    rt.roomRadius = sphere.radius

    for (const h of HOTSPOTS) {
      if (h.action.kind === 'shop') {
        counter.position.set(h.pos.x, 0, h.pos.z)
        scene.add(counter)
      } else {
        scene.add(this.buildTank(rt, h.pos, h.action.zone))
        scene.add(rt.fishLayer[h.action.zone])
      }
      const hit = new T.Mesh(
        new T.BoxGeometry(1.2, 1.3, 0.9),
        new T.MeshBasicMaterial({ visible: false }),
      )
      hit.position.set(h.pos.x, 0.65, h.pos.z)
      hit.userData.hotspotId = h.id
      scene.add(hit)
      rt.hitBoxes.push(hit)
      scene.add(this.buildLabel(rt, h.label, h.pos.x, h.action.kind === 'shop' ? 1.9 : 1.55, h.pos.z))
    }

    const penguinPos = HOTSPOTS.find((h) => h.action.kind === 'shop')!.pos
    this.addBillboard(rt, 'helper_penguin.webp', penguinPos.x + 1.05, 0, penguinPos.z - 0.1, PENGUIN_HEIGHT)

    scene.add(rt.keeper)
    rt.keeper.center.set(0.5, 0)
    this.rt = rt
    this.syncKeeperAvatar()
    this.syncFish(true)

    canvas.addEventListener('pointerdown', this.onPointer)
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(this.host)
    this.resize()
    this.kick()
  }

  private buildTank(rt: Runtime, p: Point2, zone: Zone): THREE_NS.Group {
    const { T } = rt
    const g = new T.Group()
    const stand = new T.Mesh(new T.BoxGeometry(1.0, 0.45, 0.55), new T.MeshStandardMaterial({ color: 0xc9a27a, roughness: 0.9 }))
    stand.position.y = 0.225
    stand.castShadow = true
    stand.receiveShadow = true
    const water = new T.Mesh(new T.BoxGeometry(0.92, 0.5, 0.47), new T.MeshStandardMaterial({ color: ZONE_GLASS[zone], transparent: true, opacity: 0.35, roughness: 0.2, depthWrite: false }))
    water.position.y = 0.45 + 0.25
    g.add(stand, water)
    g.position.set(p.x, 0, p.z)
    return g
  }

  private buildLabel(rt: Runtime, text: string, x: number, y: number, z: number): THREE_NS.Sprite {
    const { T } = rt
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 72
    const ctx = c.getContext('2d')!
    ctx.fillStyle = 'rgba(255,255,255,0.88)'
    ctx.beginPath()
    ctx.roundRect(4, 4, 248, 64, 32)
    ctx.fill()
    ctx.fillStyle = '#2f4a57'
    ctx.font = 'bold 34px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 128, 38)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    rt.textures.set(`label:${text}`, tex)
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }))
    s.scale.set(1.15, 1.15 * (72 / 256), 1)
    s.position.set(x, y, z)
    s.renderOrder = 10
    return s
  }

  /** Load a picture from public/assets as a texture; `onReady` runs once it is usable, `onError` if it is not. */
  private texture(rt: Runtime, file: string, onReady: (t: THREE_NS.Texture) => void, onError?: () => void): void {
    const known = rt.textures.get(file)
    if (known?.image) return onReady(known)
    new rt.T.TextureLoader().load(
      assetUrl(file),
      (t) => {
        if (this.disposed) return t.dispose()
        t.colorSpace = rt.T.SRGBColorSpace
        rt.textures.set(file, t)
        onReady(t)
      },
      undefined,
      () => onError?.(),
    )
  }

  private setSprite(sprite: THREE_NS.Sprite, tex: THREE_NS.Texture, height: number): void {
    const img = tex.image as { width: number; height: number }
    sprite.visible = true
    sprite.material.map = tex
    sprite.material.transparent = true
    sprite.material.needsUpdate = true
    sprite.scale.set(height * (img.width / img.height), height, 1)
  }

  private addBillboard(rt: Runtime, file: string, x: number, y: number, z: number, height: number): void {
    const sprite = new rt.T.Sprite(new rt.T.SpriteMaterial({ transparent: true }))
    sprite.visible = false // until its picture is in, or it would show as a white square
    sprite.center.set(0.5, 0)
    sprite.position.set(x, y, z)
    rt.scene.add(sprite)
    this.texture(rt, file, (t) => this.setSprite(sprite, t, height))
  }

  /** Keep the keeper's picture in step with the save (the player may pick one while the shop is showing). */
  private syncKeeperAvatar(): void {
    const rt = this.rt
    if (!rt) return
    const wanted = this.game.save.player.avatar ?? DEFAULT_KEEPER
    if (wanted === this.avatarShown) return
    this.avatarShown = wanted
    const apply = (t: THREE_NS.Texture) => {
      if (this.avatarShown === wanted || wanted === DEFAULT_KEEPER) this.setSprite(rt.keeper, t, KEEPER_HEIGHT)
    }
    this.texture(rt, `${wanted}.webp`, apply, () => {
      if (wanted !== DEFAULT_KEEPER) this.texture(rt, `${DEFAULT_KEEPER}.webp`, apply)
    })
  }

  /** Put the fish that live in each tank into its glass; rebuilt only when the set of fish changes. */
  private syncFish(force = false): void {
    const rt = this.rt
    if (!rt) return
    const speciesById = new Map(SPECIES.map((s) => [s.id, s]))
    const byZone: Record<Zone, string[]> = { freshwater: [], coral: [], deepsea: [] }
    for (const f of this.game.save.fish) {
      const sp = speciesById.get(f.speciesId)
      if (!sp || f.stage === 'egg' || byZone[sp.zone].length >= FISH_PER_TANK) continue
      byZone[sp.zone].push(sp.file)
    }
    const signature = JSON.stringify(byZone)
    if (!force && signature === this.fishSignature) return
    this.fishSignature = signature
    this.fishSprites = []
    for (const h of HOTSPOTS) {
      if (h.action.kind !== 'tank') continue
      const layer = rt.fishLayer[h.action.zone]
      for (const child of [...layer.children]) {
        layer.remove(child)
        ;(child as THREE_NS.Sprite).material.dispose() // the shared textures are disposed on unmount
      }
      byZone[h.action.zone].forEach((file, i) => {
        const sprite = new rt.T.Sprite(new rt.T.SpriteMaterial({ transparent: true, depthWrite: false }))
        sprite.visible = false
        const baseX = h.pos.x + (i - 1) * 0.28
        const baseY = 0.62 + (i % 2) * 0.14
        sprite.position.set(baseX, baseY, h.pos.z)
        layer.add(sprite)
        this.fishSprites.push({ sprite, baseX, baseY, phase: i * 2.1 })
        this.texture(rt, `fish/${file}`, (t) => this.setSprite(sprite, t, 0.28))
      })
    }
  }

  private resize(): void {
    const rt = this.rt
    if (!rt || !this.host) return
    const w = Math.max(1, this.host.clientWidth)
    const h = Math.max(1, this.host.clientHeight)
    rt.renderer.setSize(w, h, false)
    rt.camera.aspect = w / h
    const dist = cameraDistance(w / h, FOV, rt.roomRadius * 0.72)
    const dir = new rt.T.Vector3(0.55, 0.8, 1).normalize()
    rt.camera.position.copy(rt.roomCenter).addScaledVector(dir, dist)
    rt.camera.lookAt(rt.roomCenter)
    rt.camera.updateProjectionMatrix()
    rt.renderer.render(rt.scene, rt.camera)
  }

  private onPointer = (ev: PointerEvent): void => {
    const rt = this.rt
    if (!rt) return
    const rect = rt.renderer.domElement.getBoundingClientRect()
    const ndc = new rt.T.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1)
    rt.raycaster.setFromCamera(ndc, rt.camera)
    const hit = rt.raycaster.intersectObjects(rt.hitBoxes, false)[0] // nearest first
    const spot = hit ? HOTSPOTS.find((h) => h.id === hit.object.userData.hotspotId) : undefined
    if (spot) {
      this.walkTo(spot.stand, spot.action)
      return
    }
    const ground = new rt.T.Vector3()
    if (rt.raycaster.ray.intersectPlane(new rt.T.Plane(new rt.T.Vector3(0, 1, 0), 0), ground)) {
      this.walkTo(clampToFloor({ x: ground.x, z: ground.z }), null)
    }
  }

  /** Walk to a spot; a new target replaces the old one together with its pending action. */
  private walkTo(p: Point2, action: HotspotAction | null): void {
    this.target = clampToFloor(p)
    this.pending = action
  }

  private kick(): void {
    if (this.raf || !this.running || !this.rt) return
    this.lastTime = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (now: number): void => {
    this.raf = 0
    const rt = this.rt
    if (!rt || !this.running) return
    const dt = Math.min(100, now - this.lastTime)
    this.lastTime = now
    this.clock += dt / 1000

    if (this.target) {
      const step = moveToward(this.pos, this.target, WALK_SPEED, dt)
      this.pos = step.pos
      if (step.arrived) {
        const action = this.pending
        this.target = null
        this.pending = null
        if (action) {
          this.hooks.act(action)
          if (this.rt !== rt) return // the action switched scenes and this one was torn down
        }
      }
    }
    rt.keeper.position.set(this.pos.x, 0, this.pos.z)

    for (const f of this.fishSprites) {
      f.sprite.position.x = f.baseX + Math.sin(this.clock * 0.7 + f.phase) * 0.12
      f.sprite.position.y = f.baseY + Math.sin(this.clock * 1.3 + f.phase) * 0.04
    }
    if (now - this.lastSync > 700) {
      this.lastSync = now
      this.syncKeeperAvatar()
      this.syncFish()
    }
    rt.renderer.render(rt.scene, rt.camera)
    this.raf = requestAnimationFrame(this.frame)
  }
}
