import { describe, it, expect } from 'vitest'
import config from '../vite.config'

describe('build environment', () => {
  it('serves the app from the GitHub Pages sub-path /Fish/', () => {
    expect(config.base).toBe('/Fish/')
  })
})
