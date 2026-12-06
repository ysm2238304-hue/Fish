import type * as THREE_NS from 'three'
import { applyAnimeToonStyle } from './toonStyle'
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
  return new T.MeshToonMaterial({
    name,
    color,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
    emissive: opts?.emissive ? new T.Color(opts.emissive) : new T.Color(0x000000),
    emissiveIntensity: opts?.emissive ? 0.45 : 0,
  })
}

/**
 * Build full cel-shaded anime 3D cabinet models for the interactive facilities in the 3D hall & thumbnails.
 * Origin is centered horizontally at (0, 0, 0) with the bottom resting on Y = 0.
 */
export function buildInteractiveMachine3D(T: THREE, itemId: string): THREE_NS.Group {
  const root = new T.Group()
  root.name = itemId

  if (itemId === 'interactive_claw_machine') {
    // Hollow lower cabinet with real front-left drop chute pit
    const baseRight = new T.Mesh(new T.BoxGeometry(0.62, 0.84, 0.92), mat(T, 0x5ac8fa, 'body'))
    baseRight.position.set(0.25, 0.42, 0)
    const baseBack = new T.Mesh(new T.BoxGeometry(0.5, 0.84, 0.5), mat(T, 0x5ac8fa, 'body'))
    baseBack.position.set(-0.31, 0.42, -0.21)
    const baseLeft = new T.Mesh(new T.BoxGeometry(0.1, 0.84, 0.42), mat(T, 0x5ac8fa, 'body'))
    baseLeft.position.set(-0.51, 0.42, 0.25)
    const chuteFloor = new T.Mesh(new T.BoxGeometry(0.4, 0.22, 0.42), mat(T, 0x266fb0, 'navy_chute'))
    chuteFloor.position.set(-0.26, 0.11, 0.25)
    const chuteBack = new T.Mesh(new T.PlaneGeometry(0.38, 0.56), mat(T, 0x0f253d, 'dark_chute'))
    chuteBack.position.set(-0.26, 0.52, 0.05)
    const flap = new T.Mesh(new T.BoxGeometry(0.34, 0.3, 0.025), mat(T, 0xdaf6ff, 'glass_flap', { transparent: true, opacity: 0.48 }))
    flap.position.set(-0.26, 0.38, 0.46)
    const divRight = new T.Mesh(new T.BoxGeometry(0.02, 0.22, 0.4), mat(T, 0xd4f7ff, 'glass_div', { transparent: true, opacity: 0.38 }))
    divRight.position.set(-0.06, 0.95, 0.25)
    const panel = new T.Mesh(new T.BoxGeometry(0.68, 0.2, 0.18), mat(T, 0xfff4d9, 'body_trim'))
    panel.position.set(0.22, 0.8, 0.44)
    const coinSlot = new T.Mesh(new T.BoxGeometry(0.1, 0.14, 0.04), mat(T, 0xffc947, 'coin_slot'))
    coinSlot.position.set(0.4, 0.78, 0.53)
    // Joystick + red ball + yellow drop button
    const stick = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.1, 10), mat(T, 0xdcebf7, 'metal'))
    stick.position.set(0.06, 0.94, 0.46)
    const ball = new T.Mesh(new T.SphereGeometry(0.036, 12, 12), mat(T, 0xff5c7a, 'joy_ball'))
    ball.position.set(0.06, 1.0, 0.46)
    const btn = new T.Mesh(new T.CylinderGeometry(0.04, 0.044, 0.026, 14), mat(T, 0xffd95a, 'btn'))
    btn.position.set(0.22, 0.91, 0.46)
    root.add(baseRight, baseBack, baseLeft, chuteFloor, chuteBack, flap, divRight, panel, coinSlot, stick, ball, btn)

    // 4 pillars + transparent showcase glass + glowing pink marquee
    for (const sx of [-0.52, 0.52]) {
      for (const sz of [-0.42, 0.42]) {
        const p = new T.Mesh(new T.BoxGeometry(0.07, 1.04, 0.07), mat(T, 0x266fb0, 'navy_pillar'))
        p.position.set(sx, 1.36, sz)
        root.add(p)
      }
    }
    const glass = new T.Mesh(new T.BoxGeometry(1.02, 0.96, 0.82), mat(T, 0xc2f2ff, 'glass', { transparent: true, opacity: 0.22 }))
    glass.position.set(0, 1.32, 0)
    const marquee = new T.Mesh(new T.BoxGeometry(1.16, 0.24, 0.96), mat(T, 0xff8fab, 'marquee_glow', { emissive: 0xff6b9d }))
    marquee.position.set(0, 1.94, 0)
    // 3-prong claw inside
    const gantry = new T.Mesh(new T.BoxGeometry(0.14, 0.06, 0.14), mat(T, 0xffd95a, 'gantry'))
    gantry.position.set(0, 1.72, 0)
    const hub = new T.Mesh(new T.CylinderGeometry(0.04, 0.055, 0.08, 12), mat(T, 0xffc947, 'claw'))
    hub.position.set(0, 1.54, 0)
    root.add(glass, marquee, gantry, hub)

    // Colorful cute plushie pile inside the glass cabinet
    const colors = [0x63d2ff, 0xff8fab, 0xfff3d6, 0x2a4d8f, 0xffa95c, 0xffe66d]
    for (let i = 0; i < 12; i++) {
      const sp = new T.Mesh(new T.SphereGeometry(0.085, 10, 10), mat(T, colors[i % colors.length], 'plush_toy'))
      sp.position.set(-0.32 + (i % 4) * 0.21, 0.92 + Math.floor(i / 8) * 0.12, -0.22 + (Math.floor(i / 4) % 2) * 0.28)
      root.add(sp)
    }
  } else if (itemId === 'interactive_coin_press') {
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
