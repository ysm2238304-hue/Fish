import type * as THREE_NS from 'three'
import { applyAnimeToonStyle } from './toonStyle'

type THREE = typeof THREE_NS

export function toonMat(
  T: THREE,
  color: number,
  name = 'part',
  opts?: { transparent?: boolean; opacity?: number; emissive?: number; emissiveIntensity?: number; side?: THREE_NS.Side },
): THREE_NS.MeshToonMaterial {
  return new T.MeshToonMaterial({
    name,
    color,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
    emissive: opts?.emissive ? new T.Color(opts.emissive) : new T.Color(0x000000),
    emissiveIntensity: opts?.emissive ? (opts.emissiveIntensity ?? 0.45) : 0,
    side: opts?.side ?? T.FrontSide,
  })
}

/**
 * Build a centered rounded-corner beveled box using ExtrudeGeometry.
 * Eliminates harsh sharp BoxGeometry edges across all interactive cabinets & props.
 */
export function createRoundedBoxGeometry(
  T: THREE,
  width: number,
  height: number,
  depth: number,
  radius = 0.04,
  bevelSize = 0.012,
): THREE_NS.ExtrudeGeometry {
  const r = Math.min(radius, width * 0.42, height * 0.42)
  const b = Math.min(bevelSize, depth * 0.25, r * 0.6)
  const w = Math.max(0.01, width - b * 2)
  const h = Math.max(0.01, height - b * 2)
  const d = Math.max(0.005, depth - b * 2)
  const hw = w / 2
  const hh = h / 2

  const shape = new T.Shape()
  shape.moveTo(-hw + r, -hh)
  shape.lineTo(hw - r, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r)
  shape.lineTo(hw, hh - r)
  shape.quadraticCurveTo(hw, hh, hw - r, hh)
  shape.lineTo(-hw + r, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r)
  shape.lineTo(-hw, -hh + r)
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh)

  const geo = new T.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: b > 0.001,
    bevelSegments: 2,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 6,
  })
  geo.center()
  return geo
}

/** Build a 4-sided hollow bezel/trim frame around windows, dispenser slots, or pickup doors. */
export function createTrimFrame(
  T: THREE,
  innerW: number,
  innerH: number,
  barThickness: number,
  depth: number,
  mat: THREE_NS.Material,
): THREE_NS.Group {
  const g = new T.Group()
  const outerW = innerW + barThickness * 2
  const top = new T.Mesh(new T.BoxGeometry(outerW, barThickness, depth), mat)
  top.position.set(0, innerH / 2 + barThickness / 2, 0)
  const bot = new T.Mesh(new T.BoxGeometry(outerW, barThickness, depth), mat)
  bot.position.set(0, -innerH / 2 - barThickness / 2, 0)
  const left = new T.Mesh(new T.BoxGeometry(barThickness, innerH, depth), mat)
  left.position.set(-innerW / 2 - barThickness / 2, 0, 0)
  const right = new T.Mesh(new T.BoxGeometry(barThickness, innerH, depth), mat)
  right.position.set(innerW / 2 + barThickness / 2, 0, 0)
  g.add(top, bot, left, right)
  return g
}

/** Soft radial ground contact shadow disc so every cabinet, table, and easel feels firmly grounded. */
export function createContactShadow(T: THREE, radiusX: number, radiusZ: number, opacity = 0.28): THREE_NS.Mesh {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62)
    grad.addColorStop(0, `rgba(12, 34, 58, ${opacity})`)
    grad.addColorStop(0.65, `rgba(12, 34, 58, ${opacity * 0.45})`)
    grad.addColorStop(1, 'rgba(12, 34, 58, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
  }
  const tex = new T.CanvasTexture(canvas)
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  const mesh = new T.Mesh(new T.PlaneGeometry(radiusX * 2, radiusZ * 2), mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.004
  mesh.name = 'contact_shadow'
  return mesh
}

/**
 * Warm pastel-oak display pedestal table (bottom at y=0, top surface at y=height).
 * Used to ground prop_medallion_board.glb and side display props instead of floating in mid-air.
 */
export function createWoodDisplayTable(T: THREE, width: number, height: number, depth: number): THREE_NS.Group {
  const g = new T.Group()
  const topThick = 0.048
  const woodMat = toonMat(T, 0xe8c396, 'table_wood')
  const trimMat = toonMat(T, 0xfff3dd, 'table_trim')
  const brassMat = toonMat(T, 0xffd166, 'brass_cap')

  const top = new T.Mesh(createRoundedBoxGeometry(T, width, topThick, depth, 0.035, 0.008), woodMat)
  top.position.set(0, height - topThick / 2, 0)
  g.add(top)

  // Under-apron rail
  const apron = new T.Mesh(new T.BoxGeometry(width - 0.1, 0.06, depth - 0.1), trimMat)
  apron.position.set(0, height - topThick - 0.03, 0)
  g.add(apron)

  // 4 tapered legs with brass foot caps
  const legH = height - topThick
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx * (width / 2 - 0.075)
      const lz = sz * (depth / 2 - 0.075)
      const leg = new T.Mesh(new T.CylinderGeometry(0.028, 0.021, legH, 10), woodMat)
      leg.position.set(lx, legH / 2, lz)
      const cap = new T.Mesh(new T.CylinderGeometry(0.023, 0.021, 0.045, 10), brassMat)
      cap.position.set(lx, 0.0225, lz)
      g.add(leg, cap)
    }
  }

  // Lower cross shelf
  const shelf = new T.Mesh(createRoundedBoxGeometry(T, width - 0.14, 0.025, depth - 0.14, 0.02, 0.005), trimMat)
  shelf.position.set(0, height * 0.28, 0)
  g.add(shelf)

  applyAnimeToonStyle(T, g, { outline: true })
  g.add(createContactShadow(T, width * 0.62, depth * 0.62, 0.24))
  return g
}

/**
 * Sturdy wooden floor stand / easel supporting prop_photo_corkboard.glb cleanly from y = 0.
 * Returns the easel group with ledge at `boardBaseY` where the corkboard's bottom rests.
 */
export function createCorkboardFloorStand(T: THREE, boardWidth: number, boardBaseY = 0.72): THREE_NS.Group {
  const g = new T.Group()
  const woodMat = toonMat(T, 0xdca978, 'easel_wood')
  const footMat = toonMat(T, 0x2a6196, 'easel_foot')
  const halfX = boardWidth * 0.42

  for (const sx of [-1, 1]) {
    const post = new T.Mesh(new T.BoxGeometry(0.055, boardBaseY + 0.55, 0.055), woodMat)
    post.position.set(sx * halfX, (boardBaseY + 0.55) / 2, -0.045)
    const foot = new T.Mesh(createRoundedBoxGeometry(T, 0.08, 0.05, 0.44, 0.018, 0.006), footMat)
    foot.position.set(sx * halfX, 0.025, -0.02)
    g.add(post, foot)
  }

  const ledge = new T.Mesh(createRoundedBoxGeometry(T, boardWidth + 0.06, 0.045, 0.14, 0.015, 0.005), woodMat)
  ledge.position.set(0, boardBaseY - 0.022, 0.01)
  const brace = new T.Mesh(new T.BoxGeometry(halfX * 2, 0.045, 0.04), woodMat)
  brace.position.set(0, 0.24, -0.045)
  g.add(ledge, brace)

  applyAnimeToonStyle(T, g, { outline: true })
  g.add(createContactShadow(T, boardWidth * 0.58, 0.34, 0.24))
  return g
}

/**
 * Bright Japanese aquarium interactive-corner studio backdrop (replaces dark empty void).
 * Includes warm wood/terrazzo floor, cream-blue wainscot wall, decorative porthole windows, and soft floor rug.
 */
export function createAquariumStudioBackdrop(T: THREE): THREE_NS.Group {
  const studio = new T.Group()
  studio.name = 'aquarium_studio_backdrop'

  const floor = new T.Mesh(new T.CircleGeometry(7.5, 48), toonMat(T, 0xd9eaf5, 'studio_floor'))
  floor.rotation.x = -Math.PI / 2
  studio.add(floor)

  const rugOuter = new T.Mesh(new T.CircleGeometry(2.15, 40), toonMat(T, 0xfff5de, 'studio_rug_rim'))
  rugOuter.rotation.x = -Math.PI / 2
  rugOuter.position.set(0, 0.002, 0.15)
  const rugInner = new T.Mesh(new T.CircleGeometry(1.92, 40), toonMat(T, 0x9ee0ff, 'studio_rug_inner'))
  rugInner.rotation.x = -Math.PI / 2
  rugInner.position.set(0, 0.003, 0.15)
  studio.add(rugOuter, rugInner)

  const wallLower = new T.Mesh(new T.BoxGeometry(10.5, 1.18, 0.14), toonMat(T, 0x6ec3e8, 'wall_wainscot'))
  wallLower.position.set(0, 0.59, -1.65)
  const wallRail = new T.Mesh(new T.BoxGeometry(10.5, 0.08, 0.18), toonMat(T, 0xfff4dd, 'wall_rail'))
  wallRail.position.set(0, 1.2, -1.64)
  const wallUpper = new T.Mesh(new T.BoxGeometry(10.5, 2.8, 0.14), toonMat(T, 0xe6f6ff, 'wall_upper'))
  wallUpper.position.set(0, 2.6, -1.65)
  const baseboard = new T.Mesh(new T.BoxGeometry(10.5, 0.12, 0.18), toonMat(T, 0x2d6499, 'wall_baseboard'))
  baseboard.position.set(0, 0.06, -1.64)
  studio.add(wallLower, wallRail, wallUpper, baseboard)

  for (const px of [-2.4, 2.4]) {
    const portholeFrame = new T.Mesh(new T.TorusGeometry(0.46, 0.055, 12, 28), toonMat(T, 0xffd466, 'porthole_brass'))
    portholeFrame.position.set(px, 2.1, -1.56)
    const portholeWater = new T.Mesh(
      new T.CircleGeometry(0.44, 24),
      toonMat(T, 0x3ba7e8, 'porthole_water', { emissive: 0x52c8ff, emissiveIntensity: 0.35 }),
    )
    portholeWater.position.set(px, 2.1, -1.57)
    studio.add(portholeFrame, portholeWater)
  }

  return studio
}
