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

function mat(T: THREE, color: number, name: string, opts?: { transparent?: boolean; opacity?: number; emissive?: number }): THREE_NS.MeshToonMaterial {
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
export function buildClawCabinet3D(T: THREE, opts?: { includeHallPlushies?: boolean }): ClawCabinetHandles {
  const root = new T.Group()
  root.name = 'interactive_claw_machine'

  const bodyMat = mat(T, 0x5ac8fa, 'body')
  const navyMat = mat(T, 0x245d96, 'navy')
  const creamMat = mat(T, 0xfff5e0, 'cream')
  const coralMat = mat(T, 0xff8fab, 'marquee_glow', { emissive: 0xff6b9d })
  const brassMat = mat(T, 0xffd166, 'brass')
  const chromeMat = mat(T, 0xdcebf7, 'chrome')
  const pitMat = mat(T, 0x102740, 'dark_pit')
  const glassMat = mat(T, 0xc8f4ff, 'glass', { transparent: true, opacity: 0.16 })

  // 4 rubber leveling feet (y = 0..0.04)
  for (const sx of [-0.48, 0.48]) {
    for (const sz of [-0.38, 0.38]) {
      const foot = new T.Mesh(new T.CylinderGeometry(0.045, 0.052, 0.04, 12), navyMat)
      foot.position.set(sx, 0.02, sz)
      root.add(foot)
    }
  }

  // Hollow lower cabinet (y = 0.04..0.86) cleanly surrounding the enclosed drop chute pit
  const baseRight = new T.Mesh(createRoundedBoxGeometry(T, 0.64, 0.82, 0.94, 0.035, 0.01), bodyMat)
  baseRight.position.set(0.26, 0.45, 0)
  const baseBack = new T.Mesh(createRoundedBoxGeometry(T, 0.54, 0.82, 0.54, 0.035, 0.01), bodyMat)
  baseBack.position.set(-0.31, 0.45, -0.2)
  const baseLeft = new T.Mesh(createRoundedBoxGeometry(T, 0.12, 0.82, 0.42, 0.025, 0.008), bodyMat)
  baseLeft.position.set(-0.52, 0.45, 0.26)
  // Cream decorative skirt molding around lower cabinet
  const skirtRight = new T.Mesh(new T.BoxGeometry(0.65, 0.07, 0.96), creamMat)
  skirtRight.position.set(0.26, 0.075, 0)
  const skirtBack = new T.Mesh(new T.BoxGeometry(0.54, 0.07, 0.56), creamMat)
  skirtBack.position.set(-0.31, 0.075, -0.2)
  root.add(baseRight, baseBack, baseLeft, skirtRight, skirtBack)

  // Playfield plushie deck plate (y = 0.86) with real square cutout for drop chute
  const deckRight = new T.Mesh(new T.BoxGeometry(0.62, 0.025, 0.88), creamMat)
  deckRight.position.set(0.25, 0.855, 0)
  const deckBack = new T.Mesh(new T.BoxGeometry(0.46, 0.025, 0.48), creamMat)
  deckBack.position.set(-0.29, 0.855, -0.2)
  root.add(deckRight, deckBack)

  // Fully enclosed 4-walled drop chute pit + internal sloped stainless ramp
  const chuteBase = new T.Mesh(new T.BoxGeometry(0.42, 0.18, 0.44), navyMat)
  chuteBase.position.set(-0.26, 0.13, 0.25)
  const pitBack = new T.Mesh(new T.BoxGeometry(0.4, 0.64, 0.02), pitMat)
  pitBack.position.set(-0.26, 0.54, 0.06)
  const pitRight = new T.Mesh(new T.BoxGeometry(0.02, 0.64, 0.42), pitMat)
  pitRight.position.set(-0.06, 0.54, 0.26)
  const pitLeft = new T.Mesh(new T.BoxGeometry(0.02, 0.64, 0.42), pitMat)
  pitLeft.position.set(-0.46, 0.54, 0.26)
  const ramp = new T.Mesh(new T.BoxGeometry(0.38, 0.028, 0.46), chromeMat)
  ramp.position.set(-0.26, 0.31, 0.26)
  ramp.rotation.x = 0.36
  // Acrylic chute fence above playfield deck so plushies don't roll in accidentally
  const divMat = mat(T, 0xd4f7ff, 'glass_div', { transparent: true, opacity: 0.38 })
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
  const flapMesh = new T.Mesh(new T.BoxGeometry(0.35, 0.31, 0.02), mat(T, 0xdaf6ff, 'glass_flap', { transparent: true, opacity: 0.46 }))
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

  applyAnimeToonStyle(T, root, { outline: true })
  root.add(createContactShadow(T, 0.72, 0.64, 0.26))
  return { root, railX, gantry, rope, head, prongs, joystick, chuteFlap: flapPivot }
}

/**
 * Build full cel-shaded anime 3D cabinet models for the interactive facilities in the 3D hall & thumbnails.
 * Origin is centered horizontally at (0, 0, 0) with the bottom resting on Y = 0.
 */
export function buildInteractiveMachine3D(T: THREE, itemId: string): THREE_NS.Group {
  if (itemId === 'interactive_claw_machine') {
    return buildClawCabinet3D(T, { includeHallPlushies: true }).root
  }

  const root = new T.Group()
  root.name = itemId

  if (itemId === 'interactive_coin_press') {
    const base = new T.Mesh(new T.BoxGeometry(0.68, 0.9, 0.52), mat(T, 0x234c78, 'navy_base'))
    base.position.set(0, 0.45, 0)
    const upper = new T.Mesh(new T.BoxGeometry(0.58, 0.46, 0.44), mat(T, 0x52b6f0, 'body'))
    upper.position.set(0, 1.13, 0)
    const crown = new T.Mesh(new T.BoxGeometry(0.62, 0.14, 0.48), mat(T, 0xffd95a, 'marquee_glow', { emissive: 0xffc947 }))
    crown.position.set(0, 1.43, 0)
    const win = new T.Mesh(new T.BoxGeometry(0.36, 0.26, 0.04), mat(T, 0xcaf4ff, 'glass', { transparent: true, opacity: 0.28 }))
    win.position.set(-0.04, 1.15, 0.22)
    // Dual golden rollers visible through window
    const rA = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.24, 14), mat(T, 0xffc947, 'roller'))
    rA.rotation.z = Math.PI / 2
    rA.position.set(-0.04, 1.21, 0.08)
    const rB = rA.clone()
    rB.position.set(-0.04, 1.08, 0.08)
    // 4-pattern dial + recessed chute + sculpted catcher tray
    const dial = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.04, 16), mat(T, 0xfff4d9, 'dial'))
    dial.rotation.x = Math.PI / 2
    dial.position.set(-0.04, 0.72, 0.27)
    const chuteRecess = new T.Mesh(new T.BoxGeometry(0.24, 0.14, 0.06), mat(T, 0x0f253d, 'dark_chute'))
    chuteRecess.position.set(-0.04, 0.44, 0.25)
    const tray = new T.Mesh(new T.BoxGeometry(0.26, 0.04, 0.14), mat(T, 0x163252, 'dark_tray'))
    tray.position.set(-0.04, 0.35, 0.31)
    const trayLip = new T.Mesh(new T.BoxGeometry(0.26, 0.055, 0.024), mat(T, 0xffd95a, 'tray_lip'))
    trayLip.position.set(-0.04, 0.37, 0.38)
    // Right-side hand crank wheel
    const wheel = new T.Group()
    wheel.position.set(0.36, 1.06, 0.04)
    const rim = new T.Mesh(new T.TorusGeometry(0.18, 0.025, 10, 22), mat(T, 0xff8fab, 'crank'))
    rim.rotation.y = Math.PI / 2
    const spoke = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.34, 8), mat(T, 0xffd95a, 'crank'))
    const handle = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.12, 10), mat(T, 0xfff4d9, 'crank'))
    handle.rotation.z = Math.PI / 2
    handle.position.set(0.06, 0.17, 0)
    wheel.add(rim, spoke, handle)
    root.add(base, upper, crown, win, rA, rB, dial, chuteRecess, tray, trayLip, wheel)
  } else {
    // interactive_photo_booth
    const back = new T.Mesh(new T.BoxGeometry(1.16, 1.92, 0.12), mat(T, 0x2665a6, 'navy_wall'))
    back.position.set(0, 0.96, -0.46)
    const left = new T.Mesh(new T.BoxGeometry(0.12, 1.92, 1.02), mat(T, 0x52c2ff, 'body_wall'))
    left.position.set(-0.52, 0.96, 0)
    const frontLeft = new T.Mesh(new T.BoxGeometry(0.54, 1.92, 0.1), mat(T, 0x63d2ff, 'body_wall'))
    frontLeft.position.set(-0.27, 0.96, 0.46)
    const roof = new T.Mesh(new T.BoxGeometry(1.22, 0.2, 1.08), mat(T, 0xff8fab, 'marquee_glow', { emissive: 0xff6b9d }))
    roof.position.set(0, 2.0, 0)
    // Cream curtain on entrance side
    const curtain = new T.Mesh(new T.BoxGeometry(0.06, 1.56, 0.66), mat(T, 0xfff4d9, 'curtain'))
    curtain.position.set(0.54, 1.04, 0.12)
    // Interior glowing ocean backdrop panel + ring light
    const backdropPanel = new T.Mesh(new T.PlaneGeometry(0.86, 1.38), mat(T, 0x2d74b8, 'backdrop', { emissive: 0x3ba7ff }))
    backdropPanel.position.set(0.02, 1.04, -0.39)
    const ring = new T.Mesh(new T.TorusGeometry(0.14, 0.022, 10, 20), mat(T, 0xffffff, 'ring_glow', { emissive: 0xfff3c4 }))
    ring.rotation.y = Math.PI / 2
    ring.position.set(-0.44, 1.26, -0.02)
    // Recessed photo dispenser slot bezel + dark opening + golden ledge on outer front-left
    const slotBezel = new T.Mesh(new T.BoxGeometry(0.28, 0.14, 0.05), mat(T, 0xfff4d9, 'slot_bezel'))
    slotBezel.position.set(-0.28, 0.82, 0.51)
    const slot = new T.Mesh(new T.BoxGeometry(0.22, 0.05, 0.06), mat(T, 0x0f253d, 'dark_slot'))
    slot.position.set(-0.28, 0.82, 0.518)
    const slotLedge = new T.Mesh(new T.BoxGeometry(0.26, 0.025, 0.09), mat(T, 0xffd95a, 'slot_ledge'))
    slotLedge.position.set(-0.28, 0.75, 0.55)
    // Stool inside booth
    const stool = new T.Mesh(new T.CylinderGeometry(0.16, 0.14, 0.44, 14), mat(T, 0xffd95a, 'stool'))
    stool.position.set(0.16, 0.22, -0.02)
    root.add(back, left, frontLeft, roof, curtain, backdropPanel, ring, slotBezel, slot, slotLedge, stool)
  }

  applyAnimeToonStyle(T, root, { outline: true })
  return root
}
