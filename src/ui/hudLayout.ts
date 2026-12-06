export type HudWidgetId = 'profile' | 'resources' | 'nav' | 'actions' | 'status' | 'goal' | 'clock'

export interface HudWidgetConfig {
  id: HudWidgetId
  label: string
  visible: boolean
  scale: number
  /** Offset in px relative to its default anchor */
  dx: number
  dy: number
}

export type HudLayoutState = Record<HudWidgetId, HudWidgetConfig>

const STORAGE_KEY = 'fish_hud_layout_v1'

export const HUD_WIDGET_META: readonly { id: HudWidgetId; label: string }[] = [
  { id: 'profile', label: '館長資訊卡' },
  { id: 'clock', label: '日期時間與營業狀態' },
  { id: 'nav', label: '魚缸／展館切換' },
  { id: 'actions', label: '功能按鈕列' },
  { id: 'goal', label: '任務目標條' },
  { id: 'status', label: '快速前往列' },
]

export function defaultHudLayout(): HudLayoutState {
  const out = {} as HudLayoutState
  for (const m of HUD_WIDGET_META) {
    out[m.id] = { id: m.id, label: m.label, visible: true, scale: 1, dx: 0, dy: 0 }
  }
  return out
}

export function loadHudLayout(): HudLayoutState {
  const base = defaultHudLayout()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<Record<HudWidgetId, Partial<HudWidgetConfig>>>
    for (const m of HUD_WIDGET_META) {
      const p = parsed[m.id]
      if (!p) continue
      base[m.id] = {
        id: m.id,
        label: m.label,
        visible: typeof p.visible === 'boolean' ? p.visible : true,
        scale: typeof p.scale === 'number' && Number.isFinite(p.scale) ? Math.min(1.5, Math.max(0.7, p.scale)) : 1,
        dx: typeof p.dx === 'number' && Number.isFinite(p.dx) ? p.dx : 0,
        dy: typeof p.dy === 'number' && Number.isFinite(p.dy) ? p.dy : 0,
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return base
}

export function saveHudLayout(layout: HudLayoutState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
  } catch {
    // ignore quota errors
  }
}

export function widgetTransformStyle(cfg: HudWidgetConfig): Record<string, string> {
  return {
    transform: `translate(${Math.round(cfg.dx)}px, ${Math.round(cfg.dy)}px) scale(${cfg.scale.toFixed(2)})`,
    transformOrigin: 'top center',
  }
}
