import type * as THREE_NS from 'three'
import { applyAnimeToonStyle } from './toonStyle'
import { createContactShadow, createRoundedBoxGeometry, createTrimFrame, toonMat } from './machineGeometry'
import type { MachineKind } from '../minigames/interactiveResults'

type THREE = typeof THREE_NS

export const INTERACTIVE_MACHINE_MAP: Record<string, { kind: MachineKind; label: string; icon: string; cost: number }> = {
  interactive_claw_machine: { kind: 'claw', label: '海洋夾娃娃機', icon: '🕹️', cost: 10 },
  facility_feed_dispenser: { kind: 'feed', label: '小魚飼料投幣機', icon: '🐟', cost: 5 },
  interactive_coin_press: { kind: 'coin_press', label: '手搖紀念壓幣機', icon: '🪙', cost: 8 },
  interactive_photo_booth: { kind: 'photo_booth', label: '海洋拍立得拍貼機', icon: '📸', cost: 12 },
}

export function isCustomMachineModel(itemId: string): boolean {
  return itemId === 'interactive_claw_machine' || itemId === 'interactive_coin_press' || itemId === 'interactive_photo_booth'
}

function mat(
  T: THREE,
  color: number,
  name: string,
  opts?: { transparent?: boolean; opacity?: number; emissive?: number; side?: THREE_NS.Side },
): THREE_NS.MeshToonMaterial {
  return toonMat(T, color, name, opts)
}

export interface ClawCabinetHandles {
  root: THREE_NS.Group
  railX: THREE_NS.Object3D
  gantry: THREE_NS.Group
  rope: THREE_NS.Mesh
  head: THREE_NS.Group
  prongs: THREE_NS.Object3D[]
  joystick: THREE_NS.Group
  chuteFlap: THREE_NS.Group
}

/**
 * Shared deluxe rounded-bevel anime Claw Machine cabinet (used by BOTH 3D hall and first-person stage).
 * Origin at (0, 0, 0) with rubber leveling feet resting flush on Y = 0.
 * Real enclosed drop chute pit at x in [-0.46, -0.06], z in [0.06, 0.46].
 */
export function buildClawCabinet3D(T: THREE, opts?: { includeHallPlushies?: boolean; outline?: boolean }): ClawCabinetHandles {
  const root = new T.Group()
  root.name = 'interactive_claw_machine'

  const bodyMat = mat(T, 0x5ac8fa, 'body')
  const navyMat = mat(T, 0x245d96, 'navy')
  const creamMat = mat(T, 0xfff5e0, 'cream')
  const coralMat = mat(T, 0xff8fab, 'marquee_glow', { emissive: 0xff6b9d })
  const brassMat = mat(T, 0xffd166, 'brass')
  const chromeMat = mat(T, 0xdcebf7, 'chrome')
  const pitMat = mat(T, 0x102740, 'dark_pit')
  const glassMat = mat(T, 0xc8f4ff, 'glass', { transparent: true, opacity: 0.16, side: T.DoubleSide })
  glassMat.depthWrite = false

  // 4 rubber leveling feet (y = 0..0.04)
  for (const sx of [-0.48, 0.48]) {
    for (const sz of [-0.38, 0.38]) {
      const foot = new T.Mesh(new T.CylinderGeometry(0.045, 0.052, 0.04, 12), navyMat)
      foot.position.set(sx, 0.02, sz)
      root.add(foot)
    }
  }

  // Hollow lower cabinet (y = 0.04..0.84) with zero seam overlap around the enclosed drop chute pit
  const baseRight = new T.Mesh(createRoundedBoxGeometry(T, 0.64, 0.8, 0.94, 0.035, 0.01), bodyMat)
  baseRight.position.set(0.26, 0.44, 0)
  const baseBack = new T.Mesh(createRoundedBoxGeometry(T, 0.52, 0.8, 0.52, 0.035, 0.01), bodyMat)
  baseBack.position.set(-0.32, 0.44, -0.21)
  const baseLeft = new T.Mesh(createRoundedBoxGeometry(T, 0.11, 0.8, 0.42, 0.025, 0.008), bodyMat)
  baseLeft.position.set(-0.525, 0.44, 0.26)
  // Cream decorative skirt molding around lower cabinet
  const skirtRight = new T.Mesh(new T.BoxGeometry(0.65, 0.07, 0.96), creamMat)
  skirtRight.position.set(0.26, 0.075, 0)
  const skirtBack = new T.Mesh(new T.BoxGeometry(0.52, 0.07, 0.54), creamMat)
  skirtBack.position.set(-0.32, 0.075, -0.21)
  root.add(baseRight, baseBack, baseLeft, skirtRight, skirtBack)

  // Playfield plushie deck plate (y = 0.84..0.865) cleanly sitting on top of lower cabinet with zero overlap
  const deckRight = new T.Mesh(new T.BoxGeometry(0.62, 0.025, 0.88), creamMat)
  deckRight.position.set(0.25, 0.8525, 0)
  const deckBack = new T.Mesh(new T.BoxGeometry(0.5, 0.025, 0.5), creamMat)
  deckBack.position.set(-0.31, 0.8525, -0.21)
  root.add(deckRight, deckBack)

  // Fully enclosed 4-walled drop chute pit + internal sloped stainless ramp
  const chuteBase = new T.Mesh(new T.BoxGeometry(0.42, 0.18, 0.44), navyMat)
  chuteBase.position.set(-0.26, 0.13, 0.25)
  const pitBack = new T.Mesh(new T.BoxGeometry(0.4, 0.64, 0.02), pitMat)
  pitBack.position.set(-0.26, 0.54, 0.055)
  const pitRight = new T.Mesh(new T.BoxGeometry(0.02, 0.64, 0.42), pitMat)
  pitRight.position.set(-0.055, 0.54, 0.26)
  const pitLeft = new T.Mesh(new T.BoxGeometry(0.02, 0.64, 0.42), pitMat)
  pitLeft.position.set(-0.465, 0.54, 0.26)
  const ramp = new T.Mesh(new T.BoxGeometry(0.38, 0.028, 0.46), chromeMat)
  ramp.position.set(-0.26, 0.31, 0.26)
  ramp.rotation.x = 0.36
  // Acrylic chute fence above playfield deck so plushies don't roll in accidentally
  const divMat = mat(T, 0xd4f7ff, 'glass_div', { transparent: true, opacity: 0.36, side: T.DoubleSide })
  divMat.depthWrite = false
  const divRight = new T.Mesh(new T.BoxGeometry(0.018, 0.22, 0.4), divMat)
  divRight.position.set(-0.06, 0.97, 0.26)
  const divBack = new T.Mesh(new T.BoxGeometry(0.4, 0.22, 0.018), divMat)
  divBack.position.set(-0.26, 0.97, 0.06)
  // Framed pickup window + top-hinged transparent door + rounded tray lip
  const pickupFrame = createTrimFrame(T, 0.36, 0.32, 0.032, 0.04, creamMat)
  pickupFrame.position.set(-0.26, 0.39, 0.465)
  const hingeRod = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.38, 8), brassMat)
  hingeRod.rotation.z = Math.PI / 2
  hingeRod.position.set(-0.26, 0.545, 0.475)
  const flapPivot = new T.Group()
  flapPivot.position.set(-0.26, 0.545, 0.475)
  const flapMat = mat(T, 0xdaf6ff, 'glass_flap', { transparent: true, opacity: 0.46, side: T.DoubleSide })
  flapMat.depthWrite = false
  const flapMesh = new T.Mesh(new T.BoxGeometry(0.35, 0.31, 0.02), flapMat)
  flapMesh.position.set(0, -0.155, 0)
  const flapHandle = new T.Mesh(new T.BoxGeometry(0.14, 0.022, 0.035), brassMat)
  flapHandle.position.set(0, -0.26, 0.012)
  flapPivot.add(flapMesh, flapHandle)
  const trayLip = new T.Mesh(createRoundedBoxGeometry(T, 0.42, 0.055, 0.14, 0.02, 0.008), creamMat)
  trayLip.position.set(-0.26, 0.22, 0.51)
  root.add(chuteBase, pitBack, pitRight, pitLeft, ramp, divRight, divBack, pickupFrame, hingeRod, flapPivot, trayLip)

  // Rounded cream control console + dust-boot joystick + glowing drop button + coin slot
  const panel = new T.Mesh(createRoundedBoxGeometry(T, 0.68, 0.2, 0.2, 0.035, 0.01), creamMat)
  panel.position.set(0.24, 0.81, 0.48)
  const coinBezel = new T.Mesh(createRoundedBoxGeometry(T, 0.11, 0.15, 0.035, 0.016, 0.005), brassMat)
  coinBezel.position.set(0.43, 0.79, 0.58)
  const coinSlit = new T.Mesh(new T.BoxGeometry(0.018, 0.06, 0.04), pitMat)
  coinSlit.position.set(0.43, 0.8, 0.585)
  const joyDust = new T.Mesh(new T.CylinderGeometry(0.038, 0.044, 0.016, 14), navyMat)
  joyDust.position.set(0.08, 0.915, 0.5)
  const joystick = new T.Group()
  joystick.position.set(0.08, 0.92, 0.5)
  const stick = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.105, 10), chromeMat)
  stick.position.y = 0.052
  const ball = new T.Mesh(new T.SphereGeometry(0.035, 14, 14), mat(T, 0xff5c7a, 'joy_ball'))
  ball.position.y = 0.11
  joystick.add(stick, ball)
  const btnRim = new T.Mesh(new T.CylinderGeometry(0.048, 0.052, 0.018, 16), navyMat)
  btnRim.position.set(0.24, 0.916, 0.5)
  const dropBtn = new T.Mesh(new T.CylinderGeometry(0.038, 0.042, 0.026, 16), mat(T, 0xffd95a, 'btn_glow', { emissive: 0xffc300 }))
  dropBtn.position.set(0.24, 0.928, 0.5)
  root.add(panel, coinBezel, coinSlit, joyDust, joystick, btnRim, dropBtn)

  // 4 rounded corner pillars + brass collar caps + 4 separate transparent glass walls
  for (const sx of [-0.53, 0.53]) {
    for (const sz of [-0.43, 0.43]) {
      const pillar = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 1.04, 12), navyMat)
      pillar.position.set(sx, 1.38, sz)
      const capBot = new T.Mesh(new T.CylinderGeometry(0.044, 0.044, 0.04, 12), brassMat)
      capBot.position.set(sx, 0.88, sz)
      const capTop = capBot.clone()
      capTop.position.set(sx, 1.88, sz)
      root.add(pillar, capBot, capTop)
    }
  }
  const glassFront = new T.Mesh(new T.PlaneGeometry(1.02, 0.98), glassMat)
  glassFront.position.set(0, 1.36, 0.43)
  const glassBack = new T.Mesh(new T.PlaneGeometry(1.02, 0.98), glassMat)
  glassBack.position.set(0, 1.36, -0.43)
  glassBack.rotation.y = Math.PI
  const glassLeft = new T.Mesh(new T.PlaneGeometry(0.84, 0.98), glassMat)
  glassLeft.position.set(-0.53, 1.36, 0)
  glassLeft.rotation.y = -Math.PI / 2
  const glassRight = new T.Mesh(new T.PlaneGeometry(0.84, 0.98), glassMat)
  glassRight.position.set(0.53, 1.36, 0)
  glassRight.rotation.y = Math.PI / 2
  root.add(glassFront, glassBack, glassLeft, glassRight)

  // Rounded pastel-coral neon marquee canopy + brass top trim
  const header = new T.Mesh(createRoundedBoxGeometry(T, 1.18, 0.24, 0.98, 0.05, 0.015), coralMat)
  header.position.set(0, 1.98, 0)
  const headerBand = new T.Mesh(createRoundedBoxGeometry(T, 1.2, 0.045, 1.0, 0.03, 0.008), creamMat)
  headerBand.position.set(0, 1.87, 0)
  const headerCrest = new T.Mesh(createRoundedBoxGeometry(T, 0.42, 0.14, 0.05, 0.04, 0.008), brassMat)
  headerCrest.position.set(0, 1.99, 0.49)
  root.add(header, headerBand, headerCrest)

  // Real Dual-Axis Overhead Gantry Rails (fixed Z rails + moving X bridge rail + carriage)
  for (const sx of [-0.46, 0.46]) {
    const railZ = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.82, 10), chromeMat)
    railZ.rotation.x = Math.PI / 2
    railZ.position.set(sx, 1.81, 0)
    root.add(railZ)
  }
  const railX = new T.Group()
  railX.position.set(0, 1.79, 0)
  const bridgeBar = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.94, 10), brassMat)
  bridgeBar.rotation.z = Math.PI / 2
  const endCapL = new T.Mesh(new T.BoxGeometry(0.045, 0.045, 0.07), navyMat)
  endCapL.position.set(-0.46, 0.01, 0)
  const endCapR = endCapL.clone()
  endCapR.position.set(0.46, 0.01, 0)
  railX.add(bridgeBar, endCapL, endCapR)
  root.add(railX)

  // Moving gantry carriage + steel cable + sculpted 3-prong mechanical claw
  const gantry = new T.Group()
  gantry.position.set(0, 1.76, 0)
  const carriage = new T.Mesh(createRoundedBoxGeometry(T, 0.15, 0.065, 0.13, 0.018, 0.006), brassMat)
  gantry.add(carriage)
  const rope = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 1, 8), chromeMat)
  rope.position.y = -0.1
  gantry.add(rope)

  const head = new T.Group()
  head.position.set(0, -0.14, 0)
  const hub = new T.Mesh(new T.CylinderGeometry(0.042, 0.056, 0.065, 14), brassMat)
  const hubRing = new T.Mesh(new T.TorusGeometry(0.048, 0.01, 8, 16), navyMat)
  hubRing.rotation.x = Math.PI / 2
  hubRing.position.y = -0.02
  head.add(hub, hubRing)

  const prongs: THREE_NS.Object3D[] = []
  for (let i = 0; i < 3; i++) {
    const pivot = new T.Group()
    pivot.rotation.y = (i * Math.PI * 2) / 3
    const joint = new T.Mesh(new T.SphereGeometry(0.013, 8, 8), navyMat)
    joint.position.set(0.036, -0.02, 0)
    const upper = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.105, 8), chromeMat)
    upper.position.set(0.052, -0.065, 0)
    upper.rotation.z = 0.28
    const elbow = new T.Mesh(new T.SphereGeometry(0.011, 8, 8), brassMat)
    elbow.position.set(0.066, -0.112, 0)
    const tip = new T.Mesh(new T.CylinderGeometry(0.009, 0.006, 0.082, 8), mat(T, 0xff6b81, 'claw_tip'))
    tip.position.set(0.045, -0.146, 0)
    tip.rotation.z = -0.52
    pivot.add(joint, upper, elbow, tip)
    head.add(pivot)
    prongs.push(pivot)
  }
  gantry.add(head)
  root.add(gantry)

  if (opts?.includeHallPlushies) {
    const colors = [0x63d2ff, 0xff8fab, 0xfff3d6, 0x2a4d8f, 0xffa95c, 0xffe66d]
    let placed = 0
    for (let i = 0; i < 16 && placed < 12; i++) {
      const px = -0.32 + (i % 4) * 0.21
      const pz = -0.24 + (Math.floor(i / 4) % 3) * 0.22
      if (px < -0.04 && pz > 0.04) continue
      const sp = new T.Mesh(new T.SphereGeometry(0.082, 12, 12), mat(T, colors[placed % colors.length], 'plush_toy'))
      sp.position.set(px, 0.94 + Math.floor(placed / 8) * 0.11, pz)
      root.add(sp)
      placed++
    }
  }

  applyAnimeToonStyle(T, root, { outline: opts?.outline ?? true })
  root.add(createContactShadow(T, 0.72, 0.64, 0.26))
  return { root, railX, gantry, rope, head, prongs, joystick, chuteFlap: flapPivot }
}

export interface CoinPressCabinetHandles {
  root: THREE_NS.Group
  rollerA: THREE_NS.Object3D
  rollerB: THREE_NS.Object3D
  dial: THREE_NS.Object3D
  wheel: THREE_NS.Group
}

/**
 * Shared deluxe rounded-bevel anime Coin Press cabinet (used by BOTH 3D hall and first-person stage).
 * Roller centerline at x = -0.04, z = 0.08; hand crank axle connects directly into roller housing.
 */
export function buildCoinPressCabinet3D(T: THREE, opts?: { outline?: boolean }): CoinPressCabinetHandles {
  const root = new T.Group()
  root.name = 'interactive_coin_press'

  const navyMat = mat(T, 0x224a75, 'navy_base')
  const bodyMat = mat(T, 0x52b6f0, 'body')
  const creamMat = mat(T, 0xfff5e0, 'cream')
  const brassMat = mat(T, 0xffd166, 'brass')
  const chromeMat = mat(T, 0xdcebf7, 'chrome')
  const coralMat = mat(T, 0xff8fab, 'crank')
  const darkMat = mat(T, 0x102740, 'dark_chute')
  const glassMat = mat(T, 0xcaf4ff, 'glass', { transparent: true, opacity: 0.16, side: T.DoubleSide })
  glassMat.depthWrite = false

  // 4 brass leveling feet (y = 0..0.04)
  for (const sx of [-0.26, 0.26]) {
    for (const sz of [-0.2, 0.2]) {
      const foot = new T.Mesh(new T.CylinderGeometry(0.036, 0.042, 0.04, 12), brassMat)
      foot.position.set(sx, 0.02, sz)
      root.add(foot)
    }
  }

  // Lower navy pedestal (z = -0.26..+0.20) leaving front recess room for clean chute & tray without Z-fighting
  const base = new T.Mesh(createRoundedBoxGeometry(T, 0.68, 0.88, 0.46, 0.04, 0.012), navyMat)
  base.position.set(0, 0.48, -0.03)
  const midBand = new T.Mesh(createRoundedBoxGeometry(T, 0.7, 0.055, 0.52, 0.03, 0.008), creamMat)
  midBand.position.set(0, 0.92, -0.01)

  // True HOLLOW 5-wall upper roller housing so dual rollers & flattening coin are 100% visible through window!
  const upperBack = new T.Mesh(createRoundedBoxGeometry(T, 0.58, 0.46, 0.2, 0.035, 0.01), bodyMat)
  upperBack.position.set(0, 1.17, -0.12)
  const upperBottomL = new T.Mesh(new T.BoxGeometry(0.18, 0.08, 0.24), bodyMat)
  upperBottomL.position.set(-0.2, 0.98, 0.1)
  const upperBottomR = new T.Mesh(new T.BoxGeometry(0.26, 0.08, 0.24), bodyMat)
  upperBottomR.position.set(0.16, 0.98, 0.1)
  const upperTopL = new T.Mesh(new T.BoxGeometry(0.18, 0.08, 0.24), bodyMat)
  upperTopL.position.set(-0.2, 1.36, 0.1)
  const upperTopR = new T.Mesh(new T.BoxGeometry(0.26, 0.08, 0.24), bodyMat)
  upperTopR.position.set(0.16, 1.36, 0.1)
  const upperLeft = new T.Mesh(createRoundedBoxGeometry(T, 0.09, 0.32, 0.24, 0.025, 0.008), bodyMat)
  upperLeft.position.set(-0.245, 1.17, 0.1)
  const upperRight = new T.Mesh(createRoundedBoxGeometry(T, 0.15, 0.32, 0.24, 0.025, 0.008), bodyMat)
  upperRight.position.set(0.215, 1.17, 0.1)
  const crown = new T.Mesh(
    createRoundedBoxGeometry(T, 0.64, 0.14, 0.48, 0.045, 0.01),
    mat(T, 0xffd95a, 'marquee_glow', { emissive: 0xffc947 }),
  )
  crown.position.set(0, 1.46, 0)
  root.add(base, midBand, upperBack, upperBottomL, upperBottomR, upperTopL, upperTopR, upperLeft, upperRight, crown)

  // Top brass coin intake funnel directly aligned with roller centerline (x = -0.04, z = 0.08)
  const funnel = new T.Mesh(new T.CylinderGeometry(0.062, 0.04, 0.065, 14), brassMat)
  funnel.position.set(-0.04, 1.54, 0.08)
  const funnelSlit = new T.Mesh(new T.BoxGeometry(0.075, 0.018, 0.016), darkMat)
  funnelSlit.position.set(-0.04, 1.572, 0.08)
  root.add(funnel, funnelSlit)

  // Open chamber dark backplane + framed transparent window (no solid front-blocking geometry!)
  const chamberBack = new T.Mesh(new T.PlaneGeometry(0.36, 0.28), darkMat)
  chamberBack.position.set(-0.04, 1.17, -0.015)
  const winFrame = createTrimFrame(T, 0.34, 0.26, 0.026, 0.032, brassMat)
  winFrame.position.set(-0.04, 1.17, 0.225)
  const winPane = new T.Mesh(new T.PlaneGeometry(0.34, 0.26), glassMat)
  winPane.position.set(-0.04, 1.17, 0.228)
  root.add(chamberBack, winFrame, winPane)

  // Dual counter-rotating brass rollers with gear rings + horizontal drive axle into right crank wheel
  const buildRoller = (y: number): THREE_NS.Group => {
    const rg = new T.Group()
    rg.position.set(-0.04, y, 0.08)
    const drum = new T.Mesh(new T.CylinderGeometry(0.056, 0.056, 0.24, 16), brassMat)
    drum.rotation.z = Math.PI / 2
    const bandL = new T.Mesh(new T.CylinderGeometry(0.064, 0.064, 0.022, 14), chromeMat)
    bandL.rotation.z = Math.PI / 2
    bandL.position.x = -0.1
    const bandR = bandL.clone()
    bandR.position.x = 0.1
    rg.add(drum, bandL, bandR)
    return rg
  }
  const rollerA = buildRoller(1.23)
  const rollerB = buildRoller(1.11)
  const driveAxle = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.36, 12), chromeMat)
  driveAxle.rotation.z = Math.PI / 2
  driveAxle.position.set(0.18, 1.17, 0.08)
  const axleCollar = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.035, 14), brassMat)
  axleCollar.rotation.z = Math.PI / 2
  axleCollar.position.set(0.295, 1.17, 0.08)
  root.add(rollerA, rollerB, driveAxle, axleCollar)

  // Right-side spoked hand crank wheel connected directly to driveAxle
  const wheel = new T.Group()
  wheel.position.set(0.37, 1.17, 0.08)
  const hub = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.045, 14), brassMat)
  hub.rotation.z = Math.PI / 2
  const rim = new T.Mesh(new T.TorusGeometry(0.18, 0.024, 12, 24), coralMat)
  rim.rotation.y = Math.PI / 2
  const spokeA = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.34, 8), brassMat)
  const spokeB = spokeA.clone()
  spokeB.rotation.x = Math.PI / 2
  const handle = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.12, 10), creamMat)
  handle.rotation.z = Math.PI / 2
  handle.position.set(0.06, 0.17, 0)
  wheel.add(hub, rim, spokeA, spokeB, handle)
  root.add(wheel)

  // 4-pattern nautical selector dial mounted cleanly on pedestal front (z = 0.21)
  const dialBezel = new T.Mesh(new T.CylinderGeometry(0.125, 0.132, 0.028, 18), brassMat)
  dialBezel.rotation.x = Math.PI / 2
  dialBezel.position.set(-0.04, 0.72, 0.215)
  const dial = new T.Group()
  dial.position.set(-0.04, 0.72, 0.235)
  const dialFace = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.024, 18), creamMat)
  dialFace.rotation.x = Math.PI / 2
  const dialPointer = new T.Mesh(new T.BoxGeometry(0.026, 0.085, 0.03), coralMat)
  dialPointer.position.set(0, 0.035, 0.012)
  dial.add(dialFace, dialPointer)
  root.add(dialBezel, dial)

  // Framed recessed exit chute projecting cleanly from pedestal front (z = 0.20..0.42)
  const chuteFrame = createTrimFrame(T, 0.24, 0.15, 0.022, 0.032, brassMat)
  chuteFrame.position.set(-0.04, 0.44, 0.222)
  const chuteRecess = new T.Mesh(new T.BoxGeometry(0.24, 0.15, 0.03), darkMat)
  chuteRecess.position.set(-0.04, 0.44, 0.208)
  const chuteRamp = new T.Mesh(new T.BoxGeometry(0.22, 0.022, 0.24), chromeMat)
  chuteRamp.position.set(-0.04, 0.39, 0.24)
  chuteRamp.rotation.x = 0.42
  const tray = new T.Mesh(createRoundedBoxGeometry(T, 0.28, 0.04, 0.16, 0.02, 0.006), navyMat)
  tray.position.set(-0.04, 0.335, 0.335)
  const trayLip = new T.Mesh(createRoundedBoxGeometry(T, 0.28, 0.052, 0.024, 0.01, 0.004), brassMat)
  trayLip.position.set(-0.04, 0.36, 0.41)
  root.add(chuteFrame, chuteRecess, chuteRamp, tray, trayLip)

  applyAnimeToonStyle(T, root, { outline: opts?.outline ?? true })
  root.add(createContactShadow(T, 0.54, 0.46, 0.26))
  return { root, rollerA, rollerB, dial, wheel }
}

export interface PhotoBoothCabinetHandles {
  root: THREE_NS.Group
  curtain: THREE_NS.Object3D
  ringLight: THREE_NS.Mesh
  flashLight: THREE_NS.PointLight
}

/**
 * Shared deluxe rounded-bevel anime Photo Booth (used by BOTH 3D hall and first-person stage).
 * Includes floor plinth, brass curtain rod + pleated curtain, non-clipping ring light, stool, and framed photo-exit slot.
 */
export function buildPhotoBoothCabinet3D(T: THREE, opts?: { includeHallBackdrop?: boolean; outline?: boolean }): PhotoBoothCabinetHandles {
  const root = new T.Group()
  root.name = 'interactive_photo_booth'

  const navyMat = mat(T, 0x2665a6, 'navy_wall')
  const bodyMat = mat(T, 0x52c2ff, 'body_wall')
  const frontMat = mat(T, 0x63d2ff, 'body_wall')
  const creamMat = mat(T, 0xfff5e0, 'cream')
  const coralMat = mat(T, 0xff8fab, 'marquee_glow', { emissive: 0xff6b9d })
  const brassMat = mat(T, 0xffd166, 'brass')
  const darkMat = mat(T, 0x102740, 'dark_slot')

  // Grounded floor plinth (y = 0..0.06)
  const plinth = new T.Mesh(createRoundedBoxGeometry(T, 1.24, 0.06, 1.12, 0.04, 0.01), navyMat)
  plinth.position.set(-0.04, 0.03, 0)
  root.add(plinth)

  // Rounded-bevel walls (y = 0.06..1.92)
  const backWall = new T.Mesh(createRoundedBoxGeometry(T, 1.2, 1.86, 0.1, 0.03, 0.008), navyMat)
  backWall.position.set(-0.04, 0.99, -0.5)
  const leftWall = new T.Mesh(createRoundedBoxGeometry(T, 0.1, 1.86, 1.06, 0.03, 0.008), bodyMat)
  leftWall.position.set(-0.6, 0.99, 0)
  const frontLeftWall = new T.Mesh(createRoundedBoxGeometry(T, 0.56, 1.86, 0.09, 0.03, 0.008), frontMat)
  frontLeftWall.position.set(-0.34, 0.99, 0.48)
  root.add(backWall, leftWall, frontLeftWall)

  // Rounded pastel-coral marquee canopy + cream trim band + brass camera crest
  const roofBand = new T.Mesh(createRoundedBoxGeometry(T, 1.26, 0.05, 1.14, 0.03, 0.008), creamMat)
  roofBand.position.set(-0.04, 1.93, 0)
  const roof = new T.Mesh(createRoundedBoxGeometry(T, 1.24, 0.2, 1.12, 0.05, 0.014), coralMat)
  roof.position.set(-0.04, 2.04, 0)
  const crest = new T.Mesh(createRoundedBoxGeometry(T, 0.36, 0.12, 0.05, 0.03, 0.006), brassMat)
  crest.position.set(-0.04, 2.04, 0.56)
  root.add(roofBand, roof, crest)

  // Brass entrance curtain rod + pleated cream curtain (never floating!)
  const curtainRod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.96, 10), brassMat)
  curtainRod.rotation.x = Math.PI / 2
  curtainRod.position.set(0.54, 1.86, 0.02)
  const curtain = new T.Group()
  curtain.position.set(0.54, 1.85, 0.18)
  for (let i = 0; i < 4; i++) {
    const pleat = new T.Mesh(new T.CylinderGeometry(0.035, 0.04, 1.56, 10), creamMat)
    pleat.position.set(0, -0.78, -0.24 + i * 0.16)
    curtain.add(pleat)
  }
  root.add(curtainRod, curtain)

  // Non-clipping interior ring light + camera lens mounted on front-left inner wall (clear of backdrop)
  const camMount = new T.Group()
  camMount.position.set(-0.14, 1.48, 0.42)
  camMount.rotation.y = 0.25
  const ringLight = new T.Mesh(
    new T.TorusGeometry(0.13, 0.018, 12, 24),
    mat(T, 0xffffff, 'ring_glow', { emissive: 0xfff3c4 }),
  )
  const lens = new T.Mesh(new T.CylinderGeometry(0.038, 0.045, 0.048, 14), darkMat)
  lens.rotation.x = Math.PI / 2
  camMount.add(ringLight, lens)
  const flashLight = new T.PointLight(0xfff8e6, 0, 5)
  flashLight.position.set(0.05, 1.32, 0.14)
  root.add(camMount)
  if (!opts?.includeHallBackdrop) root.add(flashLight)

  // Cute pastel-yellow swivel stool inside booth resting on plinth (y = 0.06)
  const stoolBase = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 0.04, 14), brassMat)
  stoolBase.position.set(0.16, 0.08, -0.02)
  const stoolPost = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.36, 10), mat(T, 0xdcebf7, 'chrome'))
  stoolPost.position.set(0.16, 0.28, -0.02)
  const stoolSeat = new T.Mesh(new T.CylinderGeometry(0.17, 0.16, 0.07, 16), brassMat)
  stoolSeat.position.set(0.16, 0.48, -0.02)
  root.add(stoolBase, stoolPost, stoolSeat)

  // Framed recessed outer photo-exit slot + golden catcher ledge on front-left wall
  const slotFrame = createTrimFrame(T, 0.24, 0.08, 0.026, 0.038, creamMat)
  slotFrame.position.set(-0.3, 0.78, 0.53)
  const slotDark = new T.Mesh(new T.BoxGeometry(0.24, 0.08, 0.045), darkMat)
  slotDark.position.set(-0.3, 0.78, 0.52)
  const slotLedge = new T.Mesh(createRoundedBoxGeometry(T, 0.28, 0.028, 0.1, 0.012, 0.004), brassMat)
  slotLedge.position.set(-0.3, 0.71, 0.565)
  root.add(slotFrame, slotDark, slotLedge)

  if (opts?.includeHallBackdrop) {
    const backdropPanel = new T.Mesh(
      new T.PlaneGeometry(0.86, 1.38),
      mat(T, 0x2d74b8, 'backdrop', { emissive: 0x3ba7ff }),
    )
    backdropPanel.position.set(-0.02, 1.04, -0.43)
    root.add(backdropPanel)
  }

  applyAnimeToonStyle(T, root, { outline: opts?.outline ?? true })
  root.add(createContactShadow(T, 0.74, 0.66, 0.26))
  return { root, curtain, ringLight, flashLight }
}

/**
 * Build full cel-shaded anime 3D cabinet models for the interactive facilities in the 3D hall & thumbnails.
 * Origin is centered horizontally at (0, 0, 0) with the bottom resting on Y = 0.
 */
export function buildInteractiveMachine3D(T: THREE, itemId: string, outline = true): THREE_NS.Group {
  if (itemId === 'interactive_claw_machine') {
    return buildClawCabinet3D(T, { includeHallPlushies: true, outline }).root
  }
  if (itemId === 'interactive_coin_press') {
    return buildCoinPressCabinet3D(T, { outline }).root
  }
  return buildPhotoBoothCabinet3D(T, { includeHallBackdrop: true, outline }).root
}
