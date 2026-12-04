import { PALETTE } from '../src/data/palette'

/** Material names of a glTF that are not in the shared palette, once each, in the order they appear. */
export function offPalette(gltf: { materials?: { name?: string }[] }): string[] {
  const out: string[] = []
  for (const m of gltf.materials ?? []) {
    const name = m.name ?? '(unnamed)'
    if (!PALETTE.includes(name) && !out.includes(name)) out.push(name)
  }
  return out
}

/** The JSON chunk of a .glb file. */
export function glbJson(buf: Buffer): { materials?: { name?: string }[] } {
  const len = buf.readUInt32LE(12)
  return JSON.parse(buf.subarray(20, 20 + len).toString('utf-8'))
}
