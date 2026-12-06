export type TimeOverride = 'auto' | 'dawn' | 'day' | 'sunset' | 'night'
export type BusinessState = 'OPEN' | 'CLOSING_SOON' | 'CLOSED' | 'NIGHT_EVENT'

export interface AquariumClockInfo {
  dateText: string
  timeText: string
  weekday: string
  hour: number
  isOpen: boolean
  isNight: boolean
  businessState: BusinessState
  acceptsVisitors: boolean
  statusLabel: string
  countdownText: string
  periodIcon: string
  periodLabel: string
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const

export const OPEN_HOUR = 9
export const CLOSING_SOON_HOUR = 20.5
export const CLOSE_HOUR = 21

const OVERRIDE_HOURS: Record<Exclude<TimeOverride, 'auto'>, number> = {
  dawn: 6.2,
  day: 12.5,
  sunset: 18.0,
  night: 22.0,
}

export function effectiveHour(now: Date = new Date(), override: TimeOverride = 'auto'): number {
  if (override !== 'auto') return OVERRIDE_HOURS[override]
  return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600
}

function formatDurationHours(hoursLeft: number): string {
  const totalMin = Math.max(1, Math.round(hoursLeft * 60))
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${m} 分`
  return m > 0 ? `${h} 小時 ${m} 分` : `${h} 小時`
}

export function getAquariumClock(
  now: Date = new Date(),
  override: TimeOverride = 'auto',
  nightEventOpen = false,
): AquariumClockInfo {
  const y = now.getFullYear()
  const mo = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const weekday = `週${WEEKDAYS[now.getDay()]}`
  const hour = effectiveHour(now, override)
  const hh = String(Math.floor(hour) % 24).padStart(2, '0')
  const mm = override === 'auto' ? String(now.getMinutes()).padStart(2, '0') : '00'

  const inBusinessWindow = hour >= OPEN_HOUR && hour < CLOSE_HOUR
  const isNight = hour < 5.5 || hour >= 19.0

  let businessState: BusinessState
  if (inBusinessWindow) {
    businessState = hour >= CLOSING_SOON_HOUR ? 'CLOSING_SOON' : 'OPEN'
  } else {
    businessState = nightEventOpen ? 'NIGHT_EVENT' : 'CLOSED'
  }

  const acceptsVisitors = businessState === 'OPEN' || businessState === 'NIGHT_EVENT'
  const isOpen = businessState !== 'CLOSED'

  let periodIcon = '☀️'
  let periodLabel = '白天'
  if (hour < 5.5 || hour >= 19.5) {
    periodIcon = '🌙'
    periodLabel = '夜晚'
  } else if (hour < 8.5) {
    periodIcon = '🌅'
    periodLabel = '清晨'
  } else if (hour >= 17.0) {
    periodIcon = '🌇'
    periodLabel = '夕陽'
  }

  let statusLabel = ''
  let countdownText = ''
  if (businessState === 'OPEN') {
    statusLabel = `🟢 營業中 (${OPEN_HOUR}:00–${CLOSE_HOUR}:00)`
    countdownText = `距打烊 ${formatDurationHours(CLOSE_HOUR - hour)}`
  } else if (businessState === 'CLOSING_SOON') {
    statusLabel = '🟠 即將打烊清場'
    countdownText = `距歇業 ${formatDurationHours(CLOSE_HOUR - hour)}`
  } else if (businessState === 'NIGHT_EVENT') {
    const untilOpen = hour >= CLOSE_HOUR ? 24 - hour + OPEN_HOUR : OPEN_HOUR - hour
    statusLabel = '✨ 星光夜場營業中'
    countdownText = `距白場 ${formatDurationHours(untilOpen)}`
  } else {
    const untilOpen = hour >= CLOSE_HOUR ? 24 - hour + OPEN_HOUR : OPEN_HOUR - hour
    statusLabel = '🔒 歇業休息中'
    countdownText = `距開館 ${formatDurationHours(untilOpen)}`
  }

  return {
    dateText: `${y}/${mo}/${d} (${weekday})`,
    timeText: `${hh}:${mm}`,
    weekday,
    hour,
    isOpen,
    isNight,
    businessState,
    acceptsVisitors,
    statusLabel,
    countdownText,
    periodIcon,
    periodLabel,
  }
}
