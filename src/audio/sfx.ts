/** Lightweight procedural Web Audio sound effects (zero external audio files, respects user mute toggle). */

const MUTE_KEY = 'fish_aquarium_muted'
let ctx: AudioContext | null = null
let muted = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
})()

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  return ctx
}

export function isMuted(): boolean {
  return muted
}

export function toggleMute(): boolean {
  muted = !muted
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // ignore storage quota errors
  }
  if (!muted) playClick()
  return muted
}

export function playClick(): void {
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(580, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(840, c.currentTime + 0.05)
  g.gain.setValueAtTime(0.06, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.065)
}

export function playCoin(): void {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  ;[880, 1318.5].forEach((freq, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(freq, now + i * 0.07)
    g.gain.setValueAtTime(0.09, now + i * 0.07)
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22)
    o.connect(g).connect(c.destination)
    o.start(now + i * 0.07)
    o.stop(now + i * 0.07 + 0.24)
  })
}

export function playBubble(): void {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(320, now)
  o.frequency.exponentialRampToValueAtTime(760, now + 0.09)
  g.gain.setValueAtTime(0.08, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
  o.connect(g).connect(c.destination)
  o.start(now)
  o.stop(now + 0.11)
}
