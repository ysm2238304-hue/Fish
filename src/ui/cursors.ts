/**
 * The game's own mouse cursors, drawn as small SVGs in the ocean palette. They are installed as CSS variables
 * (`--cursor-arrow` ...) that the page's CSS and the 3D hall pick from. Touch screens have no cursor and ignore them.
 */
export const CURSOR_NAMES = ['arrow', 'hand', 'grab', 'grabbing', 'build'] as const
export type CursorName = (typeof CURSOR_NAMES)[number]

const INK = '#1f4a73'
const AQUA = '#4cc3c9'
const PINK = '#ff8fa3'
const SIZE = 32

const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${inner}</svg>`
const outline = `fill="#ffffff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`

export const CURSORS: Record<CursorName, { svg: string; size: number; hotspot: { x: number; y: number }; fallback: string }> = {
  // a pointer with a little bubble beside it
  arrow: {
    svg: wrap(
      `<path d="M3.5 2.5 L3.5 22.5 L8.6 17.8 L12.2 26 L16 24.3 L12.5 16.4 L19.6 16.4 Z" ${outline}/>` +
        `<circle cx="23.5" cy="7.5" r="3.6" fill="#ffffff" fill-opacity="0.7" stroke="${AQUA}" stroke-width="1.6"/>` +
        `<circle cx="22.4" cy="6.4" r="0.9" fill="${AQUA}"/>`,
    ),
    size: SIZE,
    hotspot: { x: 4, y: 3 },
    fallback: 'default',
  },
  // a pointing hand with a pink cuff
  hand: {
    svg: wrap(
      `<path d="M11.2 4.6 a2.1 2.1 0 0 1 4.2 0 V13 l1.1 -0.2 a2 2 0 0 1 2.4 1.4 l0.4 -0.1 a2 2 0 0 1 2.5 1.5 a2 2 0 0 1 2.4 1.9 V22 c0 3.6 -2.6 6.3 -6.2 6.3 h-2.4 c-2.5 0 -4 -1.1 -5.4 -3 L5.6 19.6 a2 2 0 0 1 3.1 -2.5 l2.5 2.6 Z" ${outline}/>` +
        `<path d="M13.4 14.5 v3.2 M17.4 15.4 v2.6 M21 16.6 v1.8" stroke="${INK}" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round" fill="none"/>` +
        `<rect x="10.6" y="26" width="10" height="3.4" rx="1.6" fill="${PINK}" stroke="${INK}" stroke-width="1.4"/>`,
    ),
    size: SIZE,
    hotspot: { x: 13, y: 3 },
    fallback: 'pointer',
  },
  // an open hand
  grab: {
    svg: wrap(
      `<path d="M8 15 V9.2 a1.9 1.9 0 0 1 3.8 0 V12 V6.6 a1.9 1.9 0 0 1 3.8 0 V12 V7.4 a1.9 1.9 0 0 1 3.8 0 V12.4 V10.6 a1.9 1.9 0 0 1 3.8 0 V19 c0 5 -3 8.4 -7.4 8.4 c-3 0 -4.7 -1.4 -6.2 -3.6 L6 18.4 a1.9 1.9 0 0 1 3 -2.3 Z" ${outline}/>` +
        `<rect x="10.4" y="25" width="9.6" height="3.4" rx="1.6" fill="${PINK}" stroke="${INK}" stroke-width="1.4"/>`,
    ),
    size: SIZE,
    hotspot: { x: 16, y: 15 },
    fallback: 'grab',
  },
  // a fist
  grabbing: {
    svg: wrap(
      `<path d="M6.8 15.6 c0 -2.2 1.7 -3.8 3.8 -3.8 h11 c2.4 0 4.2 1.8 4.2 4.2 v4.4 c0 4.6 -3.2 8 -7.6 8 h-2.2 c-3.2 0 -5.2 -1.6 -6.4 -3.8 Z" ${outline}/>` +
        `<path d="M12.4 12 v4.6 M17 12 v4.6 M21.6 12.6 v4" stroke="${INK}" stroke-opacity="0.4" stroke-width="1.3" stroke-linecap="round" fill="none"/>` +
        `<rect x="10.4" y="25.2" width="9.6" height="3.4" rx="1.6" fill="${PINK}" stroke="${INK}" stroke-width="1.4"/>`,
    ),
    size: SIZE,
    hotspot: { x: 16, y: 18 },
    fallback: 'grabbing',
  },
  // a ring with a pink centre, for placing things
  build: {
    svg: wrap(
      `<circle cx="16" cy="16" r="9" fill="#ffffff" fill-opacity="0.25" stroke="${INK}" stroke-width="3.2"/>` +
        `<circle cx="16" cy="16" r="9" fill="none" stroke="${AQUA}" stroke-width="1.6"/>` +
        `<path d="M16 2.5 v6 M16 23.5 v6 M2.5 16 h6 M23.5 16 h6" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>` +
        `<circle cx="16" cy="16" r="2.4" fill="${PINK}" stroke="${INK}" stroke-width="1.2"/>`,
    ),
    size: SIZE,
    hotspot: { x: 16, y: 16 },
    fallback: 'crosshair',
  },
}

/** The CSS `cursor` value for a cursor: the picture with its hotspot, and a plain system cursor as the fallback. */
export function cursorCss(name: CursorName): string {
  const c = CURSORS[name]
  const data = encodeURIComponent(c.svg).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`)
  return `url("data:image/svg+xml,${data}") ${c.hotspot.x} ${c.hotspot.y}, ${c.fallback}`
}

/** Publish every cursor as `--cursor-<name>` on `root` (the page's CSS decides where each one is used). */
export function installCursors(root: HTMLElement): void {
  for (const name of CURSOR_NAMES) root.style.setProperty(`--cursor-${name}`, cursorCss(name))
}

export const RIPPLE_MS = 800

/** The ring that marks where the keeper was sent: `ageMs` after the tap, how big (1 = a metre across) and how solid it is. */
export function rippleAt(ageMs: number): { scale: number; opacity: number } {
  if (!(ageMs > 0)) return { scale: 0.3, opacity: 1 }
  if (ageMs >= RIPPLE_MS) return { scale: 1.4, opacity: 0 }
  const p = ageMs / RIPPLE_MS
  return { scale: 0.3 + 1.1 * (1 - (1 - p) * (1 - p)), opacity: 1 - p }
}
