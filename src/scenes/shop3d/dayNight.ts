export interface DayNightState {
  skyHex: number
  sunHex: number
  sunIntensity: number
  hemiSkyHex: number
  hemiGroundHex: number
  hemiIntensity: number
  /** 0 = full daylight, 1 = full night (used to auto-brighten lamps & glowing exhibits). */
  nightFactor: number
  label: string
}

interface Keyframe extends DayNightState {
  hour: number
}

const KEYFRAMES: readonly Keyframe[] = [
  { hour: 0, skyHex: 0x0e1f38, sunHex: 0x72a6db, sunIntensity: 0.42, hemiSkyHex: 0x2a4a78, hemiGroundHex: 0x101c2e, hemiIntensity: 0.48, nightFactor: 1.0, label: '🌙 夜晚' },
  { hour: 5.5, skyHex: 0xdfbab8, sunHex: 0xffba85, sunIntensity: 0.85, hemiSkyHex: 0xffd5c2, hemiGroundHex: 0x4b5c6e, hemiIntensity: 0.72, nightFactor: 0.45, label: '🌅 清晨' },
  { hour: 8.5, skyHex: 0xbfe3f2, sunHex: 0xfff6e5, sunIntensity: 1.32, hemiSkyHex: 0xdff4ff, hemiGroundHex: 0x7b9bb0, hemiIntensity: 0.98, nightFactor: 0.0, label: '☀️ 白天' },
  { hour: 15.5, skyHex: 0xc2e2f0, sunHex: 0xfff0d4, sunIntensity: 1.28, hemiSkyHex: 0xdff2ff, hemiGroundHex: 0x7a96ab, hemiIntensity: 0.94, nightFactor: 0.0, label: '☀️ 白天' },
  { hour: 17.8, skyHex: 0xec9e76, sunHex: 0xff8c48, sunIntensity: 1.02, hemiSkyHex: 0xffb98a, hemiGroundHex: 0x4b425c, hemiIntensity: 0.7, nightFactor: 0.52, label: '🌇 夕陽' },
  { hour: 20.0, skyHex: 0x132645, sunHex: 0x7aaee0, sunIntensity: 0.48, hemiSkyHex: 0x2f5282, hemiGroundHex: 0x122036, hemiIntensity: 0.5, nightFactor: 0.96, label: '🌙 夜晚' },
  { hour: 24.0, skyHex: 0x0e1f38, sunHex: 0x72a6db, sunIntensity: 0.42, hemiSkyHex: 0x2a4a78, hemiGroundHex: 0x101c2e, hemiIntensity: 0.48, nightFactor: 1.0, label: '🌙 夜晚' },
]

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpHex(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff
  const ag = (a >> 8) & 0xff
  const ab = a & 0xff
  const br = (b >> 16) & 0xff
  const bg = (b >> 8) & 0xff
  const bb = b & 0xff
  const r = Math.round(lerpNum(ar, br, t))
  const g = Math.round(lerpNum(ag, bg, t))
  const bl = Math.round(lerpNum(ab, bb, t))
  return (r << 16) | (g << 8) | bl
}

/** Compute smooth real-world-clock (or preview-override) day/night lighting parameters for the 3D aquarium. */
export function dayNightAt(date: Date = new Date(), hourOverride?: number): DayNightState {
  const h =
    typeof hourOverride === 'number' && Number.isFinite(hourOverride)
      ? ((hourOverride % 24) + 24) % 24
      : date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600
  let i = 0
  while (i < KEYFRAMES.length - 2 && h >= KEYFRAMES[i + 1].hour) i++
  const a = KEYFRAMES[i]
  const b = KEYFRAMES[i + 1]
  const span = Math.max(0.001, b.hour - a.hour)
  const t = Math.max(0, Math.min(1, (h - a.hour) / span))
  return {
    skyHex: lerpHex(a.skyHex, b.skyHex, t),
    sunHex: lerpHex(a.sunHex, b.sunHex, t),
    sunIntensity: lerpNum(a.sunIntensity, b.sunIntensity, t),
    hemiSkyHex: lerpHex(a.hemiSkyHex, b.hemiSkyHex, t),
    hemiGroundHex: lerpHex(a.hemiGroundHex, b.hemiGroundHex, t),
    hemiIntensity: lerpNum(a.hemiIntensity, b.hemiIntensity, t),
    nightFactor: lerpNum(a.nightFactor, b.nightFactor, t),
    label: t < 0.5 ? a.label : b.label,
  }
}
