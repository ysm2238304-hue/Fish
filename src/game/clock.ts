export type TimeOverride = 'auto' | 'dawn' | 'day' | 'sunset' | 'night'

export interface AquariumClockInfo {
  dateText: string
  timeText: string
  weekday: string
  hour: number
  isOpen: boolean
  isNight: boolean
  statusLabel: string
  periodIcon: string
  periodLabel: string
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const

export const OPEN_HOUR = 9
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

export function getAquariumClock(
  now: Date = new Date(),
  override: TimeOverride = 'auto',
  nightEventOpen = true,
): AquariumClockInfo {
  const y = now.getFullYear()
  const mo = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const weekday = `週${WEEKDAYS[now.getDay()]}`
  const hour = effectiveHour(now, override)
  const hh = String(Math.floor(hour) % 24).padStart(2, '0')
  const mm = override === 'auto' ? String(now.getMinutes()).padStart(2, '0') : '00'

  const isOpen = hour >= OPEN_HOUR && hour < CLOSE_HOUR
  const isNight = hour < 5.5 || hour >= 19.0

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

  const statusLabel = isOpen
    ? `營業中 (${OPEN_HOUR}:00–${CLOSE_HOUR}:00)`
    : nightEventOpen
      ? '✨ 星光夜場營業中'
      : '🌙 休館整理中'

  return {
    dateText: `${y}/${mo}/${d} (${weekday})`,
    timeText: `${hh}:${mm}`,
    weekday,
    hour,
    isOpen,
    isNight,
    statusLabel,
    periodIcon,
    periodLabel,
  }
}
