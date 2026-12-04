import { describe, it, expect } from 'vitest'
import { THEMES, getTheme, themeToCssVars } from '../../src/theme/themeConfig'

describe('themes', () => {
  it('ships the ocean-blue theme named 清新海洋藍白', () => {
    expect(THEMES.map((t) => t.id)).toContain('ocean-blue')
    expect(getTheme('ocean-blue').name).toBe('清新海洋藍白')
  })

  it('throws a clear error for an unknown theme', () => {
    expect(() => getTheme('nope')).toThrow('Unknown theme: nope')
  })

  it('uses valid 6-digit hex colors throughout the palette', () => {
    for (const t of THEMES) {
      for (const color of Object.values(t.palette)) expect(color).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('maps the palette to exactly five css variables', () => {
    const theme = getTheme('ocean-blue')
    expect(themeToCssVars(theme)).toEqual({
      '--water': theme.palette.water,
      '--water-deep': theme.palette.waterDeep,
      '--accent': theme.palette.accent,
      '--ink': theme.palette.ink,
      '--paper': theme.palette.paper,
    })
  })
})
