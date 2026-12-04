export interface ThemeConfig {
  id: string
  name: string
  palette: { water: string; waterDeep: string; accent: string; ink: string; paper: string }
  ambientKelvin: number
}

export const THEMES: readonly ThemeConfig[] = [
  {
    id: 'ocean-blue',
    name: '清新海洋藍白',
    palette: { water: '#cfeaf5', waterDeep: '#7ec3df', accent: '#ff8fa3', ink: '#24445c', paper: '#f6fbfd' },
    ambientKelvin: 6500,
  },
]

export function getTheme(id: string): ThemeConfig {
  const t = THEMES.find((x) => x.id === id)
  if (!t) throw new Error(`Unknown theme: ${id}`)
  return t
}

export function themeToCssVars(theme: ThemeConfig): Record<string, string> {
  const p = theme.palette
  return {
    '--water': p.water,
    '--water-deep': p.waterDeep,
    '--accent': p.accent,
    '--ink': p.ink,
    '--paper': p.paper,
  }
}
