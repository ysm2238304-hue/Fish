import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { applyAnimeToonStyle } from '../shop3d/toonStyle'
import { createAquariumStudioBackdrop } from '../shop3d/machineGeometry'
import { CameraDirector, type CameraShot } from './CameraDirector'
import { MachineFSM, type MachineState } from './MachineFSM'
import type { InteractiveResultsSave, MedallionKind } from '../../storage/types'
import type { MachineKind } from './interactiveResults'

const PLUSH_IDS = [
  'plush_crown_whale',
  'plush_pink_jelly',
  'plush_baby_seal',
  'plush_polar_penguin',
  'plush_round_puffer',
  'plush_gold_starfish',
] as const

const PLUSH_NAMES: Record<string, string> = {
  plush_crown_whale: '皇冠鯨魚玩偶',
  plush_pink_jelly: '粉紅水母玩偶',
  plush_baby_seal: '小海豹玩偶',
  plush_polar_penguin: '極地企鵝玩偶',
  plush_round_puffer: '圓滾河豚玩偶',
  plush_gold_starfish: '金色海星玩偶',
}

const MEDALLION_NAMES: Record<MedallionKind, string> = {
  whale: '藍鯨壓紋紀念幣',
  jelly: '水母壓紋紀念幣',
  penguin: '企鵝壓紋紀念幣',
  turtle: '海龜壓紋紀念幣',
}

export type PhotoTheme = 'jelly' | 'coral' | 'polar'

export interface StageCallbacks {
  onState(state: MachineState): void
  onTip(text: string): void
  onClawResult(wonToyId: string | null, toyName: string): void
  onFeedResult(coinsEarned: number): void
  onMedallionResult(kind: MedallionKind, label: string): void
  onPhotoResult(dataUrl: string, theme: PhotoTheme): void
}

function toonMat(color: number, opts?: { transparent?: boolean; opacity?: number; emissive?: number }): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts?.emissive ? 0.45 : 0,
  })
}

export class InteractiveStage {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera: THREE.PerspectiveCamera
  private readonly director: CameraDirector
  readonly fsm = new MachineFSM()
  private readonly loader = new GLTFLoader()
  private readonly cache = new Map<string, THREE.Object3D>()
  private raf = 0
  private lastTime = 0
  private disposed = false

  // Shared 3D coin prop
  private coinObj: THREE.Object3D | null = null

  // --- Machine 1: Claw ---
  private clawGantry: THREE.Group | null = null
  private clawHead: THREE.Group | null = null
  private clawProngs: THREE.Object3D[] = []
  private clawRope: THREE.Mesh | null = null
  private clawJoystick: THREE.Object3D | null = null
  private clawX = 0
  private clawZ = 0
  private clawVelX = 0
  private clawVelZ = 0
  private clawSwingX = 0
  private clawSwingZ = 0
  private clawSwingVx = 0
  private clawSwingVz = 0
  private clawY = 1.62
  private clawOpenAngle = 0.25
  private clawPhase: 'move' | 'drop' | 'grab' | 'lift' | 'return' | 'drop_chute' = 'move'
  private clawChuteFlap: THREE.Object3D | null = null
  private clawEjectStep: 'fall' | 'pickup' | 'fly_shelf' | 'done' = 'fall'
  private clawEjectTimer = 0
  private clawDropVy = 0
  private clawFlyFrom = new THREE.Vector3()
  private clawFlyTo = new THREE.Vector3()
  private clawTargetSlot = 1
  private plushPile: Array<{ obj: THREE.Object3D; id: string; x: number; y: number; z: number; vy: number; grabbed: boolean }> = []
  private grabbedPlush: { obj: THREE.Object3D; id: string; slipAt: number } | null = null
  private shelfGroup: THREE.Group | null = null

  // --- Machine 2: Feed Dispenser ---
  private feedKnob: THREE.Object3D | null = null
  private feedFlap: THREE.Object3D | null = null
  private feedAngle = 0
  private feedDetents = 0
  private feedEjectStep: 'roll' | 'open' | 'pool' = 'roll'
  private feedStepTimer = 0
  private capsuleGroup: THREE.Group | null = null
  private capsuleTop: THREE.Object3D | null = null
  private pelletsObj: THREE.Object3D | null = null
  private fallingPellets: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; landed: boolean }> = []
  private poolRipples: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; age: number }> = []
  private miniFishes: Array<{ obj: THREE.Object3D; angle: number; radius: number; speed: number; targetX: number; targetZ: number }> = []
  private feedScattered = false

  // --- Machine 3: Coin Press ---
  private pressPattern: MedallionKind = 'whale'
  private pressDial: THREE.Object3D | null = null
  private pressWheel: THREE.Object3D | null = null
  private pressRollerA: THREE.Object3D | null = null
  private pressRollerB: THREE.Object3D | null = null
  private pressProgress = 0
  private pressMorphSpawned = false
  private pressEjectStep: 'drop' | 'pickup' | 'fly_board' | 'done' = 'drop'
  private pressEjectTimer = 0
  private pressDropVy = 0
  private pressFlyFrom = new THREE.Vector3()
  private pressFlyTo = new THREE.Vector3()
  private pressedMedallion: THREE.Object3D | null = null
  private medallionBoard: THREE.Group | null = null
  private sparkParticles: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number }> = []

  // --- Machine 4: Photo Booth ---
  private boothCurtain: THREE.Object3D | null = null
  private boothBackdrop: THREE.Object3D | null = null
  private boothProps: THREE.Object3D | null = null
  private boothRingLight: THREE.Mesh | null = null
  private boothFlashLight: THREE.PointLight | null = null
  private photoTheme: PhotoTheme = 'jelly'
  private polaroidObj: THREE.Object3D | null = null
  private polaroidPhotoMat: THREE.MeshBasicMaterial | null = null
  private corkboardGroup: THREE.Group | null = null
  private developProgress = 0
  private capturedDataUrl = ''
  private photoStoreStep: 'develop' | 'fly_cork' | 'done' = 'develop'
  private photoStoreTimer = 0
  private photoShakeEnergy = 0
  private photoTargetSlot = 0
  private photoFlyFrom = new THREE.Vector3()
  private photoFlyTo = new THREE.Vector3()

  // Input flags
  moveInput = { x: 0, z: 0 }
  crankHeld = false

  constructor(
    private readonly mountEl: HTMLElement,
    private readonly kind: MachineKind,
    private readonly results: InteractiveResultsSave,
    private readonly cb: StageCallbacks,
  ) {
    const w = Math.max(320, mountEl.clientWidth)
    const h = Math.max(240, mountEl.clientHeight)
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    this.renderer.setSize(w, h)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    mountEl.appendChild(this.renderer.domElement)

    this.scene.background = new THREE.Color(0xc7ebff)
    this.scene.fog = new THREE.Fog(0xc7ebff, 9, 22)

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.05, 40)
    this.director = new CameraDirector(this.camera)

    // Bright Japanese aquarium studio 3-point lighting
    const hemi = new THREE.HemisphereLight(0xfffdf7, 0x8ec8e8, 1.35)
    this.scene.add(hemi)
    const key = new THREE.DirectionalLight(0xfff7e8, 1.45)
    key.position.set(2.8, 4.8, 3.8)
    this.scene.add(key)
    const rim = new THREE.DirectionalLight(0x9be2ff, 0.72)
    rim.position.set(-3.2, 2.8, -2.2)
    this.scene.add(rim)

    // Bright aquarium corner studio (terrazzo floor, striped rug, wainscot wall & portholes)
    this.scene.add(createAquariumStudioBackdrop(THREE))

    this.fsm.onChange((next) => this.cb.onState(next))

    window.addEventListener('resize', this.onResize)
    void this.initScene()
    this.lastTime = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  private onResize = (): void => {
    if (this.disposed) return
    const w = Math.max(320, this.mountEl.clientWidth)
    const h = Math.max(240, this.mountEl.clientHeight)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  private async loadModel(file: string, outline = true): Promise<THREE.Object3D> {
    const hit = this.cache.get(file)
    if (hit) return hit.clone(true)
    const url = `${import.meta.env.BASE_URL}assets/models/${file}`
    try {
      const gltf = await this.loader.loadAsync(url)
      const root = gltf.scene
      applyAnimeToonStyle(THREE, root, { outline })
      this.cache.set(file, root)
      return root.clone(true)
    } catch {
      const fallback = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), toonMat(0x7cd8ff))
      return fallback
    }
  }

  private async initScene(): Promise<void> {
    this.coinObj = await this.loadModel('prop_arcade_coin.glb', true)
    this.coinObj.visible = false
    this.scene.add(this.coinObj)

    if (this.kind === 'claw') await this.buildClawMachine()
    else if (this.kind === 'feed') await this.buildFeedDispenser()
    else if (this.kind === 'coin_press') await this.buildCoinPress()
    else await this.buildPhotoBooth()

    this.goIdle()
  }

  private goIdle(): void {
    this.fsm.transition('IDLE')
    const shots: Record<MachineKind, CameraShot> = {
      claw: { id: 'idle', pos: [0.0, 1.38, 2.25], lookAt: [0, 1.08, 0], fov: 42, durationMs: 650, easing: 'cubicOut' },
      feed: { id: 'idle', pos: [0.0, 0.92, 1.75], lookAt: [0, 0.72, 0], fov: 40, durationMs: 650, easing: 'cubicOut' },
      coin_press: { id: 'idle', pos: [0.22, 1.08, 1.85], lookAt: [0, 0.92, 0], fov: 40, durationMs: 650, easing: 'cubicOut' },
      photo_booth: { id: 'idle', pos: [0.3, 1.24, 2.15], lookAt: [0.1, 1.15, 0], fov: 44, durationMs: 650, easing: 'cubicOut' },
    }
    this.director.goTo(shots[this.kind])
    const tips: Record<MachineKind, string> = {
      claw: '按下「投入代幣」開始操控 3D 夾娃娃機！',
      feed: '按下「投入代幣」轉動 3 段棘輪旋鈕領取 3D 飼料扭蛋！',
      coin_press: '先選擇想壓製的海洋圖案，再按下「投入代幣」！',
      photo_booth: '按下「投入代幣」穿過 3D 布簾進入海洋拍貼機！',
    }
    this.cb.onTip(tips[this.kind])
  }

  /** Trigger COIN_IN stage from UI button. */
  insertCoin(): void {
    if (this.fsm.state !== 'IDLE') return
    this.fsm.transition('COIN_IN')
    if (this.coinObj) this.coinObj.visible = true

    if (this.kind === 'claw') {
      this.director.goTo({ id: 'coin', pos: [0.42, 0.96, 1.05], lookAt: [0.35, 0.79, 0.5], fov: 34, durationMs: 480, easing: 'cubicOut' })
      this.cb.onTip('🪙 投入幸運代幣中...')
    } else if (this.kind === 'feed') {
      this.feedAngle = 0
      this.feedDetents = 0
      this.feedScattered = false
      this.director.goTo({ id: 'coin', pos: [0.26, 0.72, 0.92], lookAt: [0.1, 0.61, 0.38], fov: 32, durationMs: 480, easing: 'cubicOut' })
      this.cb.onTip('🪙 代幣落入飼料機投幣槽...')
    } else if (this.kind === 'coin_press') {
      this.pressProgress = 0
      this.pressMorphSpawned = false
      this.pressEjectStep = 'drop'
      this.pressEjectTimer = 0
      this.pressDropVy = 0
      this.pressedMedallion = null
      if (this.coinObj) {
        this.coinObj.scale.set(1, 1, 1)
        this.coinObj.rotation.set(0, 0, 0)
      }
      this.director.goTo({ id: 'coin', pos: [-0.05, 1.24, 0.92], lookAt: [-0.05, 1.18, 0.12], fov: 30, durationMs: 520, easing: 'cubicOut' })
      this.cb.onTip('🪙 金幣落入雙滾軸夾縫，準備開始手搖壓幣！')
    } else {
      this.developProgress = 0
      this.photoStoreStep = 'develop'
      this.photoStoreTimer = 0
      this.photoShakeEnergy = 0
      if (this.polaroidObj) this.polaroidObj.visible = false
      this.director.goTo({ id: 'enter_booth', pos: [0.26, 1.22, 0.06], lookAt: [-0.52, 1.22, -0.02], fov: 40, durationMs: 900, easing: 'cubicInOut' })
      this.cb.onTip('✨ 穿過條紋布簾進入海洋拍貼棚...')
    }
  }

  // ==================== MACHINE 1: CLAW MACHINE ====================
  private async buildClawMachine(): Promise<void> {
    const cab = new THREE.Group()
    // Hollow lower cabinet carved around the real drop chute pit at x in [-0.46, -0.06], z in [0.06, 0.46]
    const baseRight = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.86, 0.96), toonMat(0x5ac8fa))
    baseRight.position.set(0.255, 0.43, 0)
    const baseBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.86, 0.54), toonMat(0x5ac8fa))
    baseBack.position.set(-0.315, 0.43, -0.21)
    const baseLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.86, 0.42), toonMat(0x5ac8fa))
    baseLeftWall.position.set(-0.52, 0.43, 0.27)
    const baseChuteFloor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.44), toonMat(0x2a76b8))
    baseChuteFloor.position.set(-0.26, 0.11, 0.26)
    // Sloped internal ramp guiding falling plushies out the front pickup window
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.46), toonMat(0x1b4673))
    ramp.position.set(-0.26, 0.30, 0.26)
    ramp.rotation.x = 0.36
    // Dark interior pit walls so the drop hole looks deep and real
    const pitBack = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.62), toonMat(0x0f253d))
    pitBack.position.set(-0.26, 0.56, 0.065)
    // Transparent acrylic chute dividers above the plushie deck (y = 0.86)
    const divRight = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.42), toonMat(0xd4f7ff, { transparent: true, opacity: 0.38 }))
    divRight.position.set(-0.06, 0.98, 0.26)
    const divBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.02), toonMat(0xd4f7ff, { transparent: true, opacity: 0.38 }))
    divBack.position.set(-0.26, 0.98, 0.06)
    // Top-hinged transparent pickup flap at front opening
    const flapPivot = new THREE.Group()
    flapPivot.position.set(-0.26, 0.54, 0.47)
    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.025), toonMat(0xdaf6ff, { transparent: true, opacity: 0.46 }))
    flapMesh.position.set(0, -0.16, 0)
    flapPivot.add(flapMesh)
    this.clawChuteFlap = flapPivot
    // Pickup tray lip
    const trayLip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.14), toonMat(0xfff4d9))
    trayLip.position.set(-0.26, 0.22, 0.52)
    cab.add(baseRight, baseBack, baseLeftWall, baseChuteFloor, ramp, pitBack, divRight, divBack, flapPivot, trayLip)

    // Cream control panel + coin slot (shifted right to leave pickup chute clear)
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.2), toonMat(0xfff4d9))
    panel.position.set(0.22, 0.82, 0.48)
    cab.add(panel)
    const coinSlot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04), toonMat(0xffc947))
    coinSlot.position.set(0.42, 0.79, 0.58)
    cab.add(coinSlot)
    // Joystick & drop button
    const joy = new THREE.Group()
    joy.position.set(0.06, 0.93, 0.5)
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 10), toonMat(0xdcebf7))
    stick.position.y = 0.055
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), toonMat(0xff6b81))
    ball.position.y = 0.115
    joy.add(stick, ball)
    cab.add(joy)
    this.clawJoystick = joy
    const dropBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.028, 16), toonMat(0xffd95a))
    dropBtn.position.set(0.22, 0.94, 0.5)
    cab.add(dropBtn)

    // 4 Corner pillars + header marquee
    for (const sx of [-0.54, 0.54]) {
      for (const sz of [-0.44, 0.44]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.07), toonMat(0x2a76b8))
        p.position.set(sx, 1.38, sz)
        cab.add(p)
      }
    }
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.98, 0.86), toonMat(0xbef0ff, { transparent: true, opacity: 0.14 }))
    glass.position.set(0, 1.35, 0)
    cab.add(glass)
    const header = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.98), toonMat(0xff8fab, { emissive: 0xff5c8a }))
    header.position.set(0, 1.96, 0)
    cab.add(header)

    // Gantry & 3-prong claw
    const gantry = new THREE.Group()
    gantry.position.set(0, 1.76, 0)
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.14), toonMat(0xffd95a))
    gantry.add(bar)
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 8), toonMat(0xe8f7ff))
    rope.position.y = -0.1
    gantry.add(rope)
    this.clawRope = rope

    const head = new THREE.Group()
    head.position.set(0, -0.14, 0)
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.06, 12), toonMat(0xffc947))
    head.add(hub)
    this.clawProngs = []
    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group()
      pivot.rotation.y = (i * Math.PI * 2) / 3
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.016), toonMat(0xe0eef8))
      upper.position.set(0.04, -0.055, 0)
      upper.rotation.z = 0.25
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.08, 0.016), toonMat(0xff6b81))
      tip.position.set(0.05, -0.12, 0)
      tip.rotation.z = -0.45
      pivot.add(upper, tip)
      head.add(pivot)
      this.clawProngs.push(pivot)
    }
    gantry.add(head)
    cab.add(gantry)
    this.clawGantry = gantry
    this.clawHead = head
    applyAnimeToonStyle(THREE, cab, { outline: true })
    this.scene.add(cab)

    // Load 26 real 3D plushies strictly outside the hollow drop chute pit
    const templates = await Promise.all(PLUSH_IDS.map((id) => this.loadModel(`${id}.glb`, true)))
    this.plushPile = []
    let placedCount = 0
    for (let i = 0; i < 36 && placedCount < 26; i++) {
      const row = Math.floor(i / 6)
      const col = i % 6
      const x = -0.36 + col * 0.155 + (Math.random() - 0.5) * 0.03
      const z = -0.32 + (row % 4) * 0.19 + (Math.random() - 0.5) * 0.03
      // Keep the drop chute pit completely clear!
      if (x < -0.02 && z > 0.02) continue
      const idx = placedCount % PLUSH_IDS.length
      const obj = templates[idx].clone(true)
      const y = 0.88 + (placedCount >= 16 ? 0.12 : 0)
      obj.position.set(x, y, z)
      obj.rotation.y = Math.random() * Math.PI * 2
      this.scene.add(obj)
      this.plushPile.push({ obj, id: PLUSH_IDS[idx], x, y, z, vy: 0, grabbed: false })
      placedCount++
    }

    // Load prop_plush_trophy_shelf.glb right beside the machine & populate saved trophies
    const shelf = await this.loadModel('prop_plush_trophy_shelf.glb', true)
    const shelfGroup = new THREE.Group()
    shelfGroup.position.set(1.22, 0, -0.05)
    shelfGroup.rotation.y = -0.25
    shelfGroup.add(shelf)
    this.scene.add(shelfGroup)
    this.shelfGroup = shelfGroup
    for (const entry of this.results.plushShelf) {
      const m = await this.loadModel(`${entry.toyId}.glb`, true)
      this.placeOnShelfSlot(m, entry.slot)
    }
  }

  private shelfSlotLocal(slot: number): THREE.Vector3 {
    const idx = Math.max(0, Math.min(11, slot - 1))
    const col = idx % 4
    const row = Math.floor(idx / 4)
    return new THREE.Vector3(-0.34 + col * 0.225, 0.34 + row * 0.35, 0.04)
  }

  private placeOnShelfSlot(obj: THREE.Object3D, slot: number): void {
    if (!this.shelfGroup) return
    obj.position.copy(this.shelfSlotLocal(slot))
    obj.rotation.set(0, 0, 0)
    this.shelfGroup.add(obj)
  }

  /** Trigger claw drop from UI button / Space key. */
  triggerClawDrop(): void {
    if (this.kind !== 'claw' || this.fsm.state !== 'OPERATE') return
    this.fsm.transition('CLIMAX')
    this.clawPhase = 'drop'
    this.grabbedPlush = null
    this.director.goTo({
      id: 'claw_drop',
      pos: [0.0, 1.56, 1.32],
      lookAt: [this.clawX, 1.02, this.clawZ],
      fov: 32,
      durationMs: 420,
      easing: 'cubicOut',
    })
    this.cb.onTip('🕹️ 三爪張開下墜中！')
  }

  // ==================== MACHINE 2: FEED DISPENSER ====================
  private async buildFeedDispenser(): Promise<void> {
    // Load the real facility_feed_dispenser.glb so first-person matches the 3D hall 100%
    const realMach = await this.loadModel('facility_feed_dispenser.glb', true)
    realMach.position.set(0, 0, 0)
    this.scene.add(realMach)

    // Overlay articulated mint-green 3-detent ratchet knob & top-hinged coral chute flap + front tray
    const controls = new THREE.Group()
    const knob = new THREE.Group()
    knob.position.set(0, 0.56, 0.36)
    const knobBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.04, 16), toonMat(0xfff4d9))
    knobBase.rotation.x = Math.PI / 2
    const knobHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.042, 0.06), toonMat(0x52e0a8))
    knobHandle.position.z = 0.036
    knob.add(knobBase, knobHandle)
    controls.add(knob)
    this.feedKnob = knob

    // Recessed dark chute mouth + top-hinged coral flap + front catcher tray
    const chuteRecess = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.08), toonMat(0x102740))
    chuteRecess.position.set(0, 0.26, 0.33)
    const flapPivot = new THREE.Group()
    flapPivot.position.set(0, 0.35, 0.37)
    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.025), toonMat(0xff7b89))
    flapMesh.position.set(0, -0.09, 0)
    flapPivot.add(flapMesh)
    this.feedFlap = flapPivot
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.16), toonMat(0xfff4d9))
    tray.position.set(0, 0.14, 0.44)
    controls.add(chuteRecess, flapPivot, tray)
    applyAnimeToonStyle(THREE, controls, { outline: true })
    this.scene.add(controls)

    // Capsule (top + bottom halves) + 3D pellets nested inside
    const cTop = await this.loadModel('prop_gacha_capsule_top.glb', true)
    const cBot = await this.loadModel('prop_gacha_capsule_bot.glb', true)
    const capGrp = new THREE.Group()
    cTop.position.set(0, 0.03, 0)
    cBot.position.set(0, -0.02, 0)
    capGrp.add(cTop, cBot)
    capGrp.visible = false
    this.scene.add(capGrp)
    this.capsuleGroup = capGrp
    this.capsuleTop = cTop

    this.pelletsObj = await this.loadModel('prop_feed_pellets.glb', true)
    this.pelletsObj.visible = false
    this.scene.add(this.pelletsObj)

    // Touch pool beside dispenser + 5 swimming 3D mini fish
    const pool = await this.loadModel('exhibit_touch_pool.glb', false)
    pool.position.set(1.6, 0, 0)
    pool.scale.setScalar(0.62)
    this.scene.add(pool)

    const fishBase = await this.loadModel('prop_mini_fish_3d.glb', true)
    this.miniFishes = []
    for (let i = 0; i < 5; i++) {
      const f = fishBase.clone(true)
      const angle = (i * Math.PI * 2) / 5
      const radius = 0.35 + (i % 2) * 0.15
      f.position.set(1.6 + Math.cos(angle) * radius, 0.42, Math.sin(angle) * radius)
      this.scene.add(f)
      this.miniFishes.push({ obj: f, angle, radius, speed: 1.1 + i * 0.15, targetX: 1.6, targetZ: 0 })
    }
  }

  /** Step the 3-detent ratchet knob (120 deg per turn). */
  turnFeedKnob(): void {
    if (this.kind !== 'feed' || this.fsm.state !== 'OPERATE') return
    this.feedDetents += 1
    this.director.shake(0.012, 0.16)
    if (this.feedDetents < 3) {
      this.cb.onTip(`⚙️ 喀噠！棘輪突破第 ${this.feedDetents}/3 段（繼續旋轉！）`)
    } else {
      this.fsm.transition('EJECT')
      this.feedEjectStep = 'roll'
      this.feedStepTimer = 0
      if (this.capsuleTop) {
        this.capsuleTop.position.set(0, 0.03, 0)
        this.capsuleTop.rotation.set(0, 0, 0)
      }
      if (this.capsuleGroup) {
        this.capsuleGroup.visible = true
        this.capsuleGroup.position.set(0, 0.28, 0.34)
        this.capsuleGroup.rotation.set(0, 0, 0)
      }
      this.director.goTo({ id: 'feed_eject', pos: [0, 0.44, 0.96], lookAt: [0, 0.24, 0.42], fov: 32, durationMs: 420, easing: 'cubicOut', shakeAmp: 0.01 })
      this.cb.onTip('🎉 雙色扭蛋撞開頂軸珊瑚檔門滾出來了！')
    }
  }

  /** Scatter pellets into the 3D pool with parabolic arc & water ripples during STORE_RESULT. */
  scatterFeedToPool(): void {
    if (this.kind !== 'feed' || this.fsm.state !== 'STORE_RESULT' || this.feedScattered) return
    this.feedScattered = true
    const colors = [0x52c47c, 0xff8c42, 0xffd166]
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), toonMat(colors[i % colors.length]))
      m.position.set(1.22 + (Math.random() - 0.5) * 0.12, 0.92 + Math.random() * 0.12, 0.32)
      this.scene.add(m)
      this.fallingPellets.push({
        mesh: m,
        vx: 0.52 + (Math.random() - 0.5) * 0.24,
        vy: 0.35 + Math.random() * 0.25,
        vz: -0.46 + (Math.random() - 0.5) * 0.24,
        landed: false,
      })
    }
    this.cb.onTip('🍤 飼料沿拋物線灑入魚池，3D 小魚群衝過來搶食了！')
    this.cb.onFeedResult(12)
  }

  // ==================== MACHINE 3: COIN PRESS ====================
  private async buildCoinPress(): Promise<void> {
    const press = new THREE.Group()
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.92, 0.54), toonMat(0x234c78))
    base.position.set(0, 0.46, 0)
    press.add(base)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.44), toonMat(0x52b6f0))
    upper.position.set(0, 1.15, 0)
    press.add(upper)
    // Transparent roller window
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.04), toonMat(0xcaf4ff, { transparent: true, opacity: 0.25 }))
    win.position.set(-0.05, 1.18, 0.22)
    press.add(win)
    // Dual counter-rotating brass rollers
    const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 16), toonMat(0xffc947))
    rA.rotation.z = Math.PI / 2
    rA.position.set(-0.05, 1.24, 0.06)
    const rB = rA.clone()
    rB.position.set(-0.05, 1.1, 0.06)
    press.add(rA, rB)
    this.pressRollerA = rA
    this.pressRollerB = rB
    // Top coin intake funnel above dual rollers
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.1), toonMat(0xffd95a))
    intake.position.set(-0.05, 1.4, 0.12)
    press.add(intake)
    // Recessed dark exit chute + angled internal slide ramp + sculpted metallic catcher tray
    const chuteRecess = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), toonMat(0x0f253d))
    chuteRecess.position.set(-0.05, 0.44, 0.25)
    const chuteRamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.22), toonMat(0x9fb8cc))
    chuteRamp.position.set(-0.05, 0.4, 0.26)
    chuteRamp.rotation.x = 0.42
    const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), toonMat(0x1b3c5e))
    trayFloor.position.set(-0.05, 0.34, 0.34)
    const trayLip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.025), toonMat(0xffd95a))
    trayLip.position.set(-0.05, 0.365, 0.415)
    press.add(chuteRecess, chuteRamp, trayFloor, trayLip)
    // Pattern selector dial
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), toonMat(0xfff4d9))
    dial.rotation.x = Math.PI / 2
    dial.position.set(-0.05, 0.72, 0.29)
    press.add(dial)
    this.pressDial = dial
    // Right-side hand crank wheel
    const wheel = new THREE.Group()
    wheel.position.set(0.36, 1.08, 0.04)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 10, 24), toonMat(0xff8fab))
    rim.rotation.y = Math.PI / 2
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), toonMat(0xffd95a))
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10), toonMat(0xfff4d9))
    handle.rotation.z = Math.PI / 2
    handle.position.set(0.06, 0.17, 0)
    wheel.add(rim, spoke, handle)
    press.add(wheel)
    this.pressWheel = wheel
    applyAnimeToonStyle(THREE, press, { outline: true })
    this.scene.add(press)

    // Medallion board beside press + already unlocked medallions
    const board = await this.loadModel('prop_medallion_board.glb', true)
    const boardGrp = new THREE.Group()
    boardGrp.position.set(-0.98, 0.35, 0.08)
    boardGrp.rotation.y = 0.28
    boardGrp.add(board)
    this.scene.add(boardGrp)
    this.medallionBoard = boardGrp

    const order: MedallionKind[] = ['whale', 'jelly', 'penguin', 'turtle']
    for (const k of order) {
      if (!this.results.medallions[k]) continue
      const med = await this.loadModel(`coin_medallion_${k}.glb`, true)
      med.position.copy(this.medallionSlotLocal(k))
      boardGrp.add(med)
    }
  }

  private medallionSlotLocal(kind: MedallionKind): THREE.Vector3 {
    const idx = ['whale', 'jelly', 'penguin', 'turtle'].indexOf(kind)
    return new THREE.Vector3(-0.22 + Math.max(0, idx) * 0.145, 0.2, 0.06)
  }

  selectMedallionPattern(kind: MedallionKind): void {
    if (this.kind !== 'coin_press') return
    this.pressPattern = kind
    const idx = ['whale', 'jelly', 'penguin', 'turtle'].indexOf(kind)
    if (this.pressDial) this.pressDial.rotation.z = (idx * Math.PI) / 2
    this.director.goTo({ id: 'press_dial', pos: [-0.05, 0.74, 0.98], lookAt: [-0.05, 0.72, 0.32], fov: 32, durationMs: 420, easing: 'cubicOut' })
    this.cb.onTip(`🎯 已選取「${MEDALLION_NAMES[kind]}」模具，按下投幣即可開始壓製！`)
  }

  // ==================== MACHINE 4: PHOTO BOOTH ====================
  private async buildPhotoBooth(): Promise<void> {
    const booth = new THREE.Group()
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.95, 1.06), toonMat(0x47b5ff))
    body.position.set(-0.08, 0.975, -0.02)
    // Open interior cutout look: side/back walls
    booth.clear()
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.95, 0.1), toonMat(0x2867a8))
    backWall.position.set(-0.05, 0.975, -0.52)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.95, 1.06), toonMat(0x52c2ff))
    leftWall.position.set(-0.62, 0.975, 0)
    // Outer front-left wall + recessed dark photo-exit slot + tray ledge (zero clipping!)
    const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.95, 0.08), toonMat(0x63d2ff))
    frontLeftWall.position.set(-0.34, 0.975, 0.49)
    const slotBezel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.05), toonMat(0xfff4d9))
    slotBezel.position.set(-0.3, 0.78, 0.53)
    const slotDark = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.06), toonMat(0x0f253d))
    slotDark.position.set(-0.3, 0.78, 0.535)
    const slotLedge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.09), toonMat(0xffd95a))
    slotLedge.position.set(-0.3, 0.71, 0.565)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 1.12), toonMat(0xff8fab))
    roof.position.set(-0.05, 1.96, 0)
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.55, 0.62), toonMat(0xfff4d9))
    curtain.position.set(0.52, 1.08, 0.2)
    this.boothCurtain = curtain
    // Ring light inside booth
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 10, 24), toonMat(0xffffff, { emissive: 0xfff3c4 }))
    ring.rotation.y = Math.PI / 2
    ring.position.set(-0.54, 1.24, -0.02)
    this.boothRingLight = ring
    const flash = new THREE.PointLight(0xfff8e6, 0, 5)
    flash.position.set(-0.35, 1.24, -0.02)
    this.boothFlashLight = flash
    booth.add(backWall, leftWall, frontLeftWall, slotBezel, slotDark, slotLedge, roof, curtain, ring, flash)
    applyAnimeToonStyle(THREE, booth, { outline: true })
    this.scene.add(booth)

    // Load booth_interior_backdrop.glb inside booth
    const backdrop = await this.loadModel('booth_interior_backdrop.glb', true)
    backdrop.position.set(-0.48, 0.48, -0.02)
    backdrop.rotation.y = Math.PI / 2
    this.scene.add(backdrop)
    this.boothBackdrop = backdrop

    // Load booth_photo_props.glb (crown + shell glasses)
    const propsObj = await this.loadModel('booth_photo_props.glb', true)
    propsObj.position.set(-0.22, 1.18, -0.02)
    propsObj.rotation.y = Math.PI / 2
    this.scene.add(propsObj)
    this.boothProps = propsObj

    // Load prop_polaroid_3d.glb
    const polaroid = await this.loadModel('prop_polaroid_3d.glb', true)
    polaroid.visible = false
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ color: 0x333a45 }))
    photoPlane.position.set(0, 0.12, 0.012)
    polaroid.add(photoPlane)
    this.polaroidPhotoMat = photoPlane.material as THREE.MeshBasicMaterial
    this.scene.add(polaroid)
    this.polaroidObj = polaroid

    // Load prop_photo_corkboard.glb beside booth + restore saved polaroids with 3D push-pins
    const cork = await this.loadModel('prop_photo_corkboard.glb', true)
    const corkGrp = new THREE.Group()
    corkGrp.position.set(-1.35, 0.88, 0.12)
    corkGrp.rotation.y = 0.25
    corkGrp.add(cork)
    this.scene.add(corkGrp)
    this.corkboardGroup = corkGrp

    const saved = this.results.photoWall.slice(0, 8)
    for (let i = 0; i < saved.length; i++) {
      const p = await this.loadModel('prop_polaroid_3d.glb', true)
      p.position.copy(this.corkSlotLocal(i))
      p.rotation.set(0, 0, ((i % 3) - 1) * 0.06)
      this.attachPushPin(p, i)
      corkGrp.add(p)
    }
  }

  private corkSlotLocal(idx: number): THREE.Vector3 {
    const slot = idx % 8
    return new THREE.Vector3(-0.36 + (slot % 4) * 0.24, 0.22 - Math.floor(slot / 4) * 0.28, 0.08)
  }

  private attachPushPin(polaroid: THREE.Object3D, colorIdx: number): void {
    const pinColors = [0xff5c7a, 0xffd166, 0x52c4ff, 0x72e09b]
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), toonMat(pinColors[colorIdx % pinColors.length]))
    pinHead.position.set(0, 0.21, 0.022)
    const pinShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 8), toonMat(0xdcebf7))
    pinShaft.rotation.x = Math.PI / 2
    pinShaft.position.set(0, 0.21, 0.008)
    polaroid.add(pinHead, pinShaft)
  }

  setPhotoTheme(theme: PhotoTheme): void {
    this.photoTheme = theme
    const tint: Record<PhotoTheme, number> = { jelly: 0x243b6b, coral: 0x2a6c7a, polar: 0x6ba7d6 }
    this.scene.background = new THREE.Color(tint[theme])
    if (this.boothBackdrop) {
      this.boothBackdrop.traverse((c) => {
        if (c.name.includes('jelly')) c.visible = theme === 'jelly'
        if (c.name.includes('coral')) c.visible = theme === 'coral'
        if (c.name.includes('polar')) c.visible = theme === 'polar'
      })
    }
    this.cb.onTip(`🌊 已切換拍貼棚 3D 佈景：${theme === 'jelly' ? '深海發光水母' : theme === 'coral' ? '熱帶珊瑚礁' : '極地冰晶'}`)
  }

  toggleBoothProps(crown: boolean, glasses: boolean): void {
    if (this.boothProps) {
      this.boothProps.visible = crown || glasses
      this.boothProps.traverse((c) => {
        if (c.name.toLowerCase().includes('crown')) c.visible = crown
        if (c.name.toLowerCase().includes('glass')) c.visible = glasses
      })
    }
  }

  /** Capture a real WebGL screenshot inside the booth! */
  snapPhoto(): void {
    if (this.kind !== 'photo_booth' || this.fsm.state !== 'OPERATE') return
    this.fsm.transition('CLIMAX')
    if (this.boothFlashLight) this.boothFlashLight.intensity = 6.5
    this.renderer.render(this.scene, this.camera)
    this.capturedDataUrl = this.renderer.domElement.toDataURL('image/png')

    const img = new Image()
    img.onload = () => {
      const tex = new THREE.Texture(img)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.needsUpdate = true
      if (this.polaroidPhotoMat) {
        this.polaroidPhotoMat.map = tex
        this.polaroidPhotoMat.color.setHex(0x404550) // starts dark before shaking to develop
        this.polaroidPhotoMat.needsUpdate = true
      }
    }
    img.src = this.capturedDataUrl
    this.cb.onTip('⚡ 閃光咔嚓！已即時擷取 3D 拍貼畫面，正在吐出拍立得...')
  }

  /** Shake/swipe to develop the polaroid photo from dark gray to full vibrant color. */
  shakeDevelop(): void {
    if (this.kind !== 'photo_booth' || this.fsm.state !== 'STORE_RESULT' || this.photoStoreStep !== 'develop') return
    this.developProgress = Math.min(1, this.developProgress + 0.34)
    this.photoShakeEnergy = 1.0
    const c = 0.25 + this.developProgress * 0.75
    if (this.polaroidPhotoMat) this.polaroidPhotoMat.color.setRGB(c, c, c)
    this.director.shake(0.009, 0.14)
    if (this.developProgress >= 1 && this.polaroidObj && this.corkboardGroup) {
      this.photoStoreStep = 'fly_cork'
      this.photoStoreTimer = 0
      this.photoTargetSlot = this.results.photoWall.length % 8
      this.photoFlyFrom.copy(this.polaroidObj.position)
      const slotWorld = this.corkSlotLocal(this.photoTargetSlot)
      this.corkboardGroup.updateMatrixWorld(true)
      this.corkboardGroup.localToWorld(slotWorld)
      this.photoFlyTo.copy(slotWorld)
      // Frame the EXACT pin slot on the 3D corkboard!
      this.director.goTo({
        id: 'photo_wall_exact',
        pos: [slotWorld.x + 0.14, slotWorld.y + 0.06, slotWorld.z + 0.68],
        lookAt: [slotWorld.x, slotWorld.y + 0.06, slotWorld.z],
        fov: 28,
        durationMs: 680,
        easing: 'cubicInOut',
      })
      this.cb.onTip(`📌 顯影 100%！正在將拍立得釘上軟木牆第 ${this.photoTargetSlot + 1} 格...`)
    } else {
      this.cb.onTip(`👋 甩乾顯影中 ${Math.round(this.developProgress * 100)}%（再甩一下！）`)
    }
  }

  // ==================== MAIN ANIMATION LOOP ====================
  private loop = (now: number): void => {
    if (this.disposed) return
    const dt = Math.min(0.05, (now - this.lastTime) / 1000)
    this.lastTime = now

    this.fsm.tick(dt)
    this.updateMachine(dt)
    this.director.update(dt)
    this.renderer.render(this.scene, this.camera)
    this.raf = requestAnimationFrame(this.loop)
  }

  private updateMachine(dt: number): void {
    const st = this.fsm.state
    const t = this.fsm.stateTime

    // Shared COIN_IN animation
    if (st === 'COIN_IN') {
      if (this.coinObj) {
        this.coinObj.rotation.y += dt * 10
        const p = Math.min(1, t / 0.75)
        if (this.kind === 'claw') this.coinObj.position.set(0.35, 0.94 - p * 0.18, 0.66 - p * 0.14)
        else if (this.kind === 'feed') this.coinObj.position.set(0.1, 0.76 - p * 0.16, 0.45 - p * 0.1)
        else if (this.kind === 'coin_press') this.coinObj.position.set(-0.05, 1.44 - p * 0.22, 0.14)
        else this.coinObj.visible = false
      }
      if (this.kind === 'photo_booth' && this.boothCurtain) {
        this.boothCurtain.rotation.z = Math.sin(t * 6) * 0.28 * Math.max(0, 1 - t)
      }
      if (t >= 0.85) {
        if (this.coinObj) {
          if (this.kind === 'coin_press') {
            // Keep coin visible inside the dual brass rollers for real-time flattening!
            this.coinObj.visible = true
            this.coinObj.position.set(-0.05, 1.22, 0.14)
            this.coinObj.rotation.set(0, 0, 0)
            this.coinObj.scale.set(1, 1, 1)
          } else {
            this.coinObj.visible = false
          }
        }
        this.enterOperate()
      }
      return
    }

    if (this.kind === 'claw') this.updateClaw(dt, st, t)
    else if (this.kind === 'feed') this.updateFeed(dt, st, t)
    else if (this.kind === 'coin_press') this.updateCoinPress(dt, st, t)
    else this.updatePhotoBooth(dt, st, t)
  }

  private enterOperate(): void {
    this.fsm.transition('OPERATE')
    if (this.kind === 'claw') {
      this.clawPhase = 'move'
      this.director.goTo({
        id: 'claw_op',
        pos: [0, 1.38, 1.82],
        lookAt: [0, 1.14, 0],
        fov: 42,
        durationMs: 550,
        easing: 'cubicOut',
        follow: this.clawGantry ? { target: this.clawGantry, weightX: 0.22, weightY: 0, weightZ: 0 } : undefined,
      })
      this.cb.onTip('🕹️ 用方向鍵／WASD 或下方搖桿移動天車，按「下爪！」抓取玩偶')
    } else if (this.kind === 'feed') {
      this.director.goTo({ id: 'feed_op', pos: [0, 0.56, 1.05], lookAt: [0, 0.76, 0.18], fov: 40, durationMs: 550, easing: 'cubicOut' })
      this.cb.onTip('🔄 點擊「旋轉旋鈕」突破 3 段棘輪卡點（120° × 3）！')
    } else if (this.kind === 'coin_press') {
      this.fsm.transition('CLIMAX')
      this.director.goTo({ id: 'press_climax', pos: [0.86, 1.12, 1.18], lookAt: [0.08, 1.08, 0.04], fov: 36, durationMs: 550, easing: 'cubicOut' })
      this.cb.onTip('⚙️ 按住「手搖壓幣」感受 2.2 倍金屬壓扁阻力與金火花！')
    } else {
      this.cb.onTip('📸 挑選 3D 佈景與皇冠／墨鏡道具，按下「拍照」擷取真 3D 畫面！')
    }
  }

  private updateClaw(dt: number, st: MachineState, _t: number): void {
    if (!this.clawGantry || !this.clawHead) return
    if (st === 'OPERATE') {
      const targetVx = this.moveInput.x * 0.55
      const targetVz = this.moveInput.z * 0.55
      this.clawVelX += (targetVx - this.clawVelX) * Math.min(1, dt * 8)
      this.clawVelZ += (targetVz - this.clawVelZ) * Math.min(1, dt * 8)
      this.clawX = Math.max(-0.36, Math.min(0.36, this.clawX + this.clawVelX * dt))
      this.clawZ = Math.max(-0.28, Math.min(0.28, this.clawZ + this.clawVelZ * dt))
      // Spring-damped pendulum sway (k=22, c=4.2)
      this.clawSwingVx += (-22 * this.clawSwingX - 4.2 * this.clawSwingVx - this.clawVelX * 14) * dt
      this.clawSwingVz += (-22 * this.clawSwingZ - 4.2 * this.clawSwingVz - this.clawVelZ * 14) * dt
      this.clawSwingX += this.clawSwingVx * dt
      this.clawSwingZ += this.clawSwingVz * dt
      if (this.clawJoystick) {
        this.clawJoystick.rotation.z = -this.moveInput.x * 0.35
        this.clawJoystick.rotation.x = this.moveInput.z * 0.35
      }
      this.clawOpenAngle += (0.28 - this.clawOpenAngle) * Math.min(1, dt * 6)
    } else if (st === 'CLIMAX') {
      if (this.clawPhase === 'drop') {
        this.clawOpenAngle += (0.76 - this.clawOpenAngle) * Math.min(1, dt * 8) // 44 deg open
        this.clawY = Math.max(1.02, this.clawY - dt * 0.72)
        if (this.clawY <= 1.025) {
          this.clawPhase = 'grab'
          this.director.shake(0.01, 0.15)
          // Find nearest plushie within grab radius
          let best: (typeof this.plushPile)[number] | null = null
          let bestD = Infinity
          for (const p of this.plushPile) {
            if (p.grabbed) continue
            const d = Math.hypot(p.x - this.clawX, p.z - this.clawZ)
            if (d < bestD) {
              bestD = d
              best = p
            }
          }
          if (best && bestD <= 0.115) {
            const willSlip = bestD > 0.065 && Math.random() < 0.4
            best.grabbed = true
            this.grabbedPlush = { obj: best.obj, id: best.id, slipAt: willSlip ? 1.38 : 99 }
            this.cb.onTip(willSlip ? '😱 抓到邊邊了！有點晃動...' : '✨ 穩穩抱緊玩偶！正在升起...')
          } else {
            this.cb.onTip('😅 差一點點！下次再對準一點～')
          }
        }
      } else if (this.clawPhase === 'grab') {
        this.clawOpenAngle += (0.2 - this.clawOpenAngle) * Math.min(1, dt * 10) // 12 deg closed
        if (this.clawOpenAngle <= 0.25) {
          this.clawPhase = 'lift'
          this.director.goTo({ id: 'claw_lift', pos: [0, 1.44, 1.72], lookAt: [this.clawX, 1.26, this.clawZ], fov: 38, durationMs: 480, easing: 'cubicOut' })
        }
      } else if (this.clawPhase === 'lift') {
        this.clawY = Math.min(1.62, this.clawY + dt * 0.55)
        if (this.grabbedPlush) {
          this.grabbedPlush.obj.position.set(this.clawX, this.clawY - 0.16, this.clawZ)
          if (this.clawY >= this.grabbedPlush.slipAt) {
            this.director.shake(0.014, 0.18)
            this.grabbedPlush.obj.position.y = 0.92
            this.grabbedPlush = null
            this.cb.onTip('💦 哎呀！半空中滑落了！')
          }
        }
        if (this.clawY >= 1.615) this.clawPhase = 'return'
      } else if (this.clawPhase === 'return') {
        const dx = -0.26 - this.clawX
        const dz = 0.24 - this.clawZ
        const dist = Math.hypot(dx, dz)
        if (dist > 0.02) {
          this.clawX += (dx / dist) * Math.min(dist, dt * 0.65)
          this.clawZ += (dz / dist) * Math.min(dist, dt * 0.65)
          if (this.grabbedPlush) this.grabbedPlush.obj.position.set(this.clawX, this.clawY - 0.16, this.clawZ)
        } else {
          this.fsm.transition('EJECT')
          this.clawOpenAngle = 0.76
          this.clawEjectStep = 'fall'
          this.clawEjectTimer = 0
          this.clawDropVy = 0
          this.director.goTo({ id: 'claw_eject', pos: [-0.52, 0.92, 1.34], lookAt: [-0.26, 0.45, 0.32], fov: 34, durationMs: 420, easing: 'cubicOut' })
          if (this.grabbedPlush) this.cb.onTip('⬇️ 鬆爪！玩偶掉進出貨洞口了！')
        }
      }
    } else if (st === 'EJECT') {
      this.clawEjectTimer += dt
      if (!this.grabbedPlush) {
        if (this.clawEjectTimer >= 0.75) {
          this.fsm.transition('STORE_RESULT')
          this.cb.onTip('再投一枚代幣試試看吧！')
          this.cb.onClawResult(null, '')
        }
      } else if (this.clawEjectStep === 'fall') {
        const obj = this.grabbedPlush.obj
        this.clawDropVy -= 7.2 * dt
        obj.position.y += this.clawDropVy * dt
        obj.rotation.x += dt * 4.5
        // Bounce down the internal sloped ramp and push open the top-hinged pickup flap
        if (obj.position.y <= 0.34) {
          obj.position.y = 0.34
          if (Math.abs(this.clawDropVy) > 0.8) {
            this.clawDropVy = Math.abs(this.clawDropVy) * 0.28
            this.director.shake(0.01, 0.14)
          } else {
            this.clawDropVy = 0
          }
          obj.position.z = Math.min(0.58, obj.position.z + dt * 0.78)
          if (this.clawChuteFlap && obj.position.z > 0.34) {
            this.clawChuteFlap.rotation.x = -Math.min(1.05, (obj.position.z - 0.34) * 4.4)
          }
        }
        if (obj.position.z >= 0.56 && this.clawEjectTimer >= 0.95) {
          this.clawEjectStep = 'pickup'
          this.clawEjectTimer = 0
          this.clawFlyFrom.copy(obj.position)
          this.clawFlyTo.set(-0.36, 0.92, 0.92)
          this.director.goTo({ id: 'claw_pickup', pos: [-0.36, 0.98, 1.48], lookAt: [-0.36, 0.92, 0.92], fov: 32, durationMs: 480, easing: 'cubicOut' })
          this.cb.onTip(`🎉 從取物口拿出「${PLUSH_NAMES[this.grabbedPlush.id] ?? this.grabbedPlush.id}」！`)
        }
      } else if (this.clawEjectStep === 'pickup') {
        const obj = this.grabbedPlush.obj
        const p = Math.min(1, this.clawEjectTimer / 0.55)
        const easeP = 1 - (1 - p) ** 3
        obj.position.lerpVectors(this.clawFlyFrom, this.clawFlyTo, easeP)
        obj.rotation.x *= 1 - Math.min(1, dt * 8)
        obj.rotation.y += dt * 3.8
        if (this.clawChuteFlap) this.clawChuteFlap.rotation.x *= 1 - Math.min(1, dt * 6)
        if (this.clawEjectTimer >= 1.35) {
          this.clawEjectStep = 'fly_shelf'
          this.clawEjectTimer = 0
          this.clawTargetSlot = Math.min(12, this.results.plushShelf.length + 1)
          this.clawFlyFrom.copy(obj.position)
          const slotWorld = this.shelfSlotLocal(this.clawTargetSlot)
          if (this.shelfGroup) {
            this.shelfGroup.updateMatrixWorld(true)
            this.shelfGroup.localToWorld(slotWorld)
          }
          this.clawFlyTo.copy(slotWorld)
          // Frame the EXACT target shelf slot in the camera!
          this.director.goTo({
            id: 'claw_shelf_exact',
            pos: [slotWorld.x - 0.14, slotWorld.y + 0.16, slotWorld.z + 0.86],
            lookAt: [slotWorld.x, slotWorld.y + 0.04, slotWorld.z],
            fov: 32,
            durationMs: 720,
            easing: 'cubicInOut',
          })
          this.cb.onTip('✨ 正在把玩偶擺進 3D 戰利品展示架專屬空位...')
        }
      } else if (this.clawEjectStep === 'fly_shelf') {
        const obj = this.grabbedPlush.obj
        const p = Math.min(1, this.clawEjectTimer / 0.78)
        const easeP = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
        obj.position.lerpVectors(this.clawFlyFrom, this.clawFlyTo, easeP)
        obj.position.y += Math.sin(p * Math.PI) * 0.24
        obj.rotation.y += dt * (1 - p) * 4
        if (p >= 1) {
          this.clawEjectStep = 'done'
          this.fsm.transition('STORE_RESULT')
          const wonId = this.grabbedPlush.id
          this.placeOnShelfSlot(obj, this.clawTargetSlot)
          this.director.shake(0.006, 0.1)
          this.cb.onTip(`🏆 「${PLUSH_NAMES[wonId] ?? wonId}」已穩穩放進展示架第 ${this.clawTargetSlot} 格！`)
          this.cb.onClawResult(wonId, PLUSH_NAMES[wonId] ?? wonId)
          this.grabbedPlush = null
        }
      }
    }

    this.clawGantry.position.set(this.clawX, 1.76, this.clawZ)
    const dropLen = Math.max(0.12, 1.76 - this.clawY)
    if (this.clawRope) {
      this.clawRope.scale.y = dropLen
      this.clawRope.position.y = -dropLen / 2
    }
    this.clawHead.position.y = -dropLen
    this.clawHead.rotation.z = Math.max(-0.28, Math.min(0.28, this.clawSwingX * 0.25))
    this.clawHead.rotation.x = Math.max(-0.28, Math.min(0.28, this.clawSwingZ * 0.25))
    for (const p of this.clawProngs) p.rotation.z = this.clawOpenAngle
  }

  private updateFeed(dt: number, st: MachineState, _t: number): void {
    const targetRot = (this.feedDetents * Math.PI * 2) / 3
    if (this.feedKnob) {
      this.feedAngle += (targetRot - this.feedAngle) * Math.min(1, dt * 8)
      this.feedKnob.rotation.z = -this.feedAngle
    }
    // Mini 3D fish swimming in pool (accelerate & converge when pellets land!)
    for (const f of this.miniFishes) {
      f.angle += dt * (this.feedScattered ? f.speed * 2.4 : f.speed)
      const r = this.feedScattered ? Math.max(0.11, f.radius * 0.42) : f.radius
      const nx = 1.6 + Math.cos(f.angle) * r
      const nz = Math.sin(f.angle) * r
      f.obj.rotation.y = Math.atan2(nx - f.obj.position.x, nz - f.obj.position.z)
      f.obj.position.set(nx, 0.42 + Math.sin(f.angle * 3.5) * 0.03, nz)
    }

    // Parabolic 3D pellets falling into the pool & spawning expanding water ripples
    for (let i = this.fallingPellets.length - 1; i >= 0; i--) {
      const fp = this.fallingPellets[i]
      if (!fp.landed) {
        fp.vy -= 3.6 * dt
        fp.mesh.position.x += fp.vx * dt
        fp.mesh.position.y += fp.vy * dt
        fp.mesh.position.z += fp.vz * dt
        if (fp.mesh.position.y <= 0.45) {
          fp.landed = true
          fp.mesh.position.y = 0.45
          const rMat = new THREE.MeshBasicMaterial({ color: 0xd8f8ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
          const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.055, 20), rMat)
          ring.rotation.x = -Math.PI / 2
          ring.position.set(fp.mesh.position.x, 0.455, fp.mesh.position.z)
          this.scene.add(ring)
          this.poolRipples.push({ mesh: ring, mat: rMat, age: 0 })
        }
      }
    }
    for (let i = this.poolRipples.length - 1; i >= 0; i--) {
      const rp = this.poolRipples[i]
      rp.age += dt
      const s = 1 + rp.age * 4.5
      rp.mesh.scale.set(s, s, 1)
      rp.mat.opacity = Math.max(0, 0.85 - rp.age * 1.1)
      if (rp.age >= 0.8) {
        this.scene.remove(rp.mesh)
        rp.mat.dispose()
        this.poolRipples.splice(i, 1)
      }
    }

    if (st === 'EJECT' && this.capsuleGroup) {
      this.feedStepTimer += dt
      if (this.feedEjectStep === 'roll') {
        const p = Math.min(1, this.feedStepTimer / 0.72)
        this.capsuleGroup.position.set(0, 0.28 - p * 0.09 + Math.abs(Math.sin(p * Math.PI * 2)) * 0.05, 0.34 + p * 0.16)
        this.capsuleGroup.rotation.x = p * Math.PI * 2.2
        if (this.feedFlap) this.feedFlap.rotation.x = -Math.sin(p * Math.PI) * 1.05
        if (this.feedStepTimer >= 0.8) {
          this.feedEjectStep = 'open'
          this.feedStepTimer = 0
          this.director.goTo({ id: 'feed_open', pos: [0, 0.62, 1.06], lookAt: [0, 0.56, 0.58], fov: 30, durationMs: 420, easing: 'cubicOut' })
          this.cb.onTip('✨ 扭蛋彈開 48°！露出滿滿 3D 海洋飼料！')
        }
      } else if (this.feedEjectStep === 'open') {
        const p = Math.min(1, this.feedStepTimer / 0.55)
        const easeP = 1 - (1 - p) ** 3
        this.capsuleGroup.position.lerp(new THREE.Vector3(0, 0.56, 0.58), Math.min(1, dt * 7))
        this.capsuleGroup.rotation.x *= 1 - Math.min(1, dt * 8)
        this.capsuleGroup.rotation.y += dt * 1.8
        if (this.capsuleTop) {
          this.capsuleTop.position.set(easeP * 0.075, 0.03 + easeP * 0.085, 0)
          this.capsuleTop.rotation.z = -easeP * 0.84 // 48 deg pop open!
        }
        if (this.pelletsObj) {
          this.pelletsObj.visible = true
          this.pelletsObj.position.set(this.capsuleGroup.position.x, this.capsuleGroup.position.y + 0.01, this.capsuleGroup.position.z)
        }
        if (this.feedStepTimer >= 1.35) {
          this.feedEjectStep = 'pool'
          this.fsm.transition('STORE_RESULT')
          if (this.capsuleGroup) this.capsuleGroup.visible = false
          if (this.pelletsObj) this.pelletsObj.visible = false
          this.director.goTo({ id: 'feed_pool', pos: [1.18, 1.08, 1.32], lookAt: [1.6, 0.45, 0], fov: 38, durationMs: 750, easing: 'cubicInOut' })
          this.cb.onTip('🍤 鏡頭轉向 3D 展示池！按「灑入魚池」看小魚群搶食！')
        }
      }
    }
  }

  private updateCoinPress(dt: number, st: MachineState, _t: number): void {
    // Update golden spark particles
    for (let i = this.sparkParticles.length - 1; i >= 0; i--) {
      const sp = this.sparkParticles[i]
      sp.life -= dt
      sp.mesh.position.x += sp.vx * dt
      sp.mesh.position.y += sp.vy * dt
      sp.mesh.position.z += sp.vz * dt
      sp.vy -= 3.2 * dt
      if (sp.life <= 0) {
        this.scene.remove(sp.mesh)
        this.sparkParticles.splice(i, 1)
      }
    }

    if (st === 'CLIMAX' && this.crankHeld) {
      // 3-stage resistance curve: 0-35% fast, 35-70% 2.2x heavy + shake + sparks, 70-100% release
      const speed = this.pressProgress < 0.35 ? 0.55 : this.pressProgress < 0.7 ? 0.25 : 0.75
      this.pressProgress = Math.min(1, this.pressProgress + dt * speed)
      const spin = dt * speed * 12
      if (this.pressWheel) this.pressWheel.rotation.x += spin
      if (this.pressRollerA) this.pressRollerA.rotation.x += spin * 1.4
      if (this.pressRollerB) this.pressRollerB.rotation.x -= spin * 1.4

      // Real-time coin flattening between the dual brass rollers!
      if (this.pressProgress < 0.72 && this.coinObj) {
        const fp = this.pressProgress / 0.72
        this.coinObj.visible = true
        this.coinObj.position.set(-0.05 + (this.pressProgress > 0.35 ? (Math.random() - 0.5) * 0.008 : 0), 1.22 - fp * 0.12, 0.14)
        this.coinObj.scale.set(1 + fp * 0.12, 1 + fp * 0.48, Math.max(0.42, 1 - fp * 0.58))
      } else if (!this.pressMorphSpawned) {
        this.pressMorphSpawned = true
        if (this.coinObj) {
          this.coinObj.visible = false
          this.coinObj.scale.set(1, 1, 1)
        }
        void this.spawnPressedMedallion()
      } else if (this.pressedMedallion) {
        const ep = (this.pressProgress - 0.72) / 0.28
        this.pressedMedallion.position.set(-0.05, 1.06 - ep * 0.2, 0.16 + ep * 0.08)
      }

      if (this.pressProgress >= 0.35 && this.pressProgress <= 0.72) {
        this.director.shake(0.015, 0.1)
        if (Math.random() < 0.48) {
          const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.012), toonMat(0xffe066, { emissive: 0xffc300 }))
          spark.position.set(-0.05 + (Math.random() - 0.5) * 0.08, 1.16, 0.16)
          this.scene.add(spark)
          this.sparkParticles.push({
            mesh: spark,
            vx: (Math.random() - 0.5) * 1.2,
            vy: 0.6 + Math.random() * 0.9,
            vz: 0.4 + Math.random() * 0.8,
            life: 0.45,
          })
        }
      }
      if (this.pressProgress >= 1) {
        this.crankHeld = false
        this.fsm.transition('EJECT')
        this.pressEjectStep = 'drop'
        this.pressEjectTimer = 0
        this.pressDropVy = -0.3
        if (!this.pressMorphSpawned) {
          this.pressMorphSpawned = true
          void this.spawnPressedMedallion()
        }
        this.director.goTo({ id: 'press_eject', pos: [-0.05, 0.56, 0.94], lookAt: [-0.05, 0.38, 0.34], fov: 32, durationMs: 440, easing: 'cubicOut' })
        this.cb.onTip('✨ 壓製完成！立體浮雕紀念幣沿滑道掉進金屬托盤！')
      }
    } else if (st === 'EJECT' && this.pressedMedallion) {
      this.pressEjectTimer += dt
      const med = this.pressedMedallion
      if (this.pressEjectStep === 'drop') {
        this.pressDropVy -= 6.5 * dt
        med.position.y += this.pressDropVy * dt
        med.position.z = Math.min(0.36, med.position.z + dt * 0.55)
        med.rotation.x += dt * 5
        if (med.position.y <= 0.38) {
          med.position.y = 0.38
          if (Math.abs(this.pressDropVy) > 0.7) {
            this.pressDropVy = Math.abs(this.pressDropVy) * 0.32
            this.director.shake(0.009, 0.12)
          } else {
            this.pressDropVy = 0
          }
        }
        if (this.pressEjectTimer >= 0.85) {
          this.pressEjectStep = 'pickup'
          this.pressEjectTimer = 0
          this.pressFlyFrom.copy(med.position)
          this.pressFlyTo.set(-0.05, 0.76, 0.74)
          this.director.goTo({ id: 'press_pickup', pos: [-0.05, 0.78, 1.14], lookAt: [-0.05, 0.76, 0.74], fov: 30, durationMs: 460, easing: 'cubicOut' })
          this.cb.onTip(`🪙 拿起「${MEDALLION_NAMES[this.pressPattern]}」欣賞立體浮雕光澤！`)
        }
      } else if (this.pressEjectStep === 'pickup') {
        const p = Math.min(1, this.pressEjectTimer / 0.5)
        const easeP = 1 - (1 - p) ** 3
        med.position.lerpVectors(this.pressFlyFrom, this.pressFlyTo, easeP)
        med.rotation.x *= 1 - Math.min(1, dt * 8)
        med.rotation.y += dt * 3.8
        if (this.pressEjectTimer >= 1.35) {
          this.pressEjectStep = 'fly_board'
          this.pressEjectTimer = 0
          this.pressFlyFrom.copy(med.position)
          const slotWorld = this.medallionSlotLocal(this.pressPattern)
          if (this.medallionBoard) {
            this.medallionBoard.updateMatrixWorld(true)
            this.medallionBoard.localToWorld(slotWorld)
          }
          this.pressFlyTo.copy(slotWorld)
          // Frame the EXACT medallion slot on the 3D collector board!
          this.director.goTo({
            id: 'press_board_exact',
            pos: [slotWorld.x + 0.14, slotWorld.y + 0.1, slotWorld.z + 0.68],
            lookAt: [slotWorld.x, slotWorld.y, slotWorld.z],
            fov: 28,
            durationMs: 680,
            easing: 'cubicInOut',
          })
          this.cb.onTip('✨ 正在把紀念幣嵌進展示板專屬凹槽...')
        }
      } else if (this.pressEjectStep === 'fly_board') {
        const p = Math.min(1, this.pressEjectTimer / 0.72)
        const easeP = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
        med.position.lerpVectors(this.pressFlyFrom, this.pressFlyTo, easeP)
        med.position.y += Math.sin(p * Math.PI) * 0.16
        med.rotation.y += dt * (1 - p) * 3.5
        if (p >= 1) {
          this.pressEjectStep = 'done'
          this.fsm.transition('STORE_RESULT')
          if (this.medallionBoard) {
            med.position.copy(this.medallionSlotLocal(this.pressPattern))
            med.rotation.set(0, 0, 0)
            this.medallionBoard.add(med)
          }
          this.director.shake(0.007, 0.12)
          this.cb.onMedallionResult(this.pressPattern, MEDALLION_NAMES[this.pressPattern])
          this.cb.onTip(`🏅 「${MEDALLION_NAMES[this.pressPattern]}」已咔一聲嵌進專屬凹槽！`)
        }
      }
    }
  }

  private async spawnPressedMedallion(): Promise<void> {
    const med = await this.loadModel(`coin_medallion_${this.pressPattern}.glb`, true)
    med.position.set(-0.05, 1.04, 0.16)
    this.scene.add(med)
    this.pressedMedallion = med
  }

  private updatePhotoBooth(dt: number, st: MachineState, t: number): void {
    if (this.boothRingLight) {
      const m = this.boothRingLight.material as THREE.MeshToonMaterial
      m.emissiveIntensity = st === 'CLIMAX' ? 1.8 : st === 'OPERATE' ? 0.65 + Math.sin(t * 5) * 0.25 : 0.25
    }
    if (this.boothFlashLight && this.boothFlashLight.intensity > 0) {
      this.boothFlashLight.intensity = Math.max(0, this.boothFlashLight.intensity - dt * 16)
    }
    if (st === 'CLIMAX' && t >= 0.75) {
      this.fsm.transition('EJECT')
      if (this.polaroidObj) {
        this.polaroidObj.visible = true
        this.polaroidObj.position.set(-0.3, 0.72, 0.53)
        this.polaroidObj.rotation.set(0, 0, 0)
      }
      this.director.goTo({ id: 'photo_eject', pos: [-0.3, 0.9, 1.32], lookAt: [-0.3, 0.8, 0.58], fov: 29, durationMs: 620, easing: 'cubicInOut' })
      this.cb.onTip('🖨️ 3D 拍立得相紙正從取相口滑出...')
    } else if (st === 'EJECT' && this.polaroidObj) {
      const p = Math.min(1, t / 0.85)
      this.polaroidObj.position.set(-0.3, 0.72 + p * 0.04, 0.53 + p * 0.21)
      if (t >= 0.95) {
        this.fsm.transition('STORE_RESULT')
        this.photoStoreStep = 'develop'
        this.photoStoreTimer = 0
        this.director.goTo({ id: 'photo_develop', pos: [-0.3, 0.92, 1.42], lookAt: [-0.3, 0.9, 0.96], fov: 28, durationMs: 420, easing: 'cubicOut' })
        this.cb.onTip('👋 點擊「甩乾顯影」揮動拍立得讓照片清晰顯現！')
      }
    } else if (st === 'STORE_RESULT' && this.polaroidObj) {
      this.photoStoreTimer += dt
      if (this.photoStoreStep === 'develop') {
        this.photoShakeEnergy = Math.max(0, this.photoShakeEnergy - dt * 2.4)
        const wave = Math.sin(t * 28) * this.photoShakeEnergy
        this.polaroidObj.position.lerp(new THREE.Vector3(-0.3 + wave * 0.055, 0.82, 0.96), Math.min(1, dt * 8))
        this.polaroidObj.rotation.z = Math.sin(t * 4) * 0.06 + wave * 0.28
      } else if (this.photoStoreStep === 'fly_cork') {
        const p = Math.min(1, this.photoStoreTimer / 0.72)
        const easeP = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
        this.polaroidObj.position.lerpVectors(this.photoFlyFrom, this.photoFlyTo, easeP)
        this.polaroidObj.position.y += Math.sin(p * Math.PI) * 0.14
        this.polaroidObj.rotation.y = easeP * 0.25
        this.polaroidObj.rotation.z *= 1 - Math.min(1, dt * 8)
        if (p >= 1) {
          this.photoStoreStep = 'done'
          if (this.corkboardGroup) {
            const pinned = this.polaroidObj.clone(true)
            pinned.position.copy(this.corkSlotLocal(this.photoTargetSlot))
            pinned.rotation.set(0, 0, ((this.photoTargetSlot % 3) - 1) * 0.06)
            pinned.visible = true
            this.attachPushPin(pinned, this.photoTargetSlot)
            this.corkboardGroup.add(pinned)
            this.polaroidObj.visible = false
          }
          this.director.shake(0.008, 0.12)
          this.cb.onPhotoResult(this.capturedDataUrl, this.photoTheme)
          this.cb.onTip(`📌 啪！彩色圖釘已把拍立得永久釘上軟木牆第 ${this.photoTargetSlot + 1} 格！`)
        }
      }
    }
  }

  playAgain(): void {
    this.goIdle()
  }

  dispose(): void {
    this.disposed = true
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.onResize)
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
