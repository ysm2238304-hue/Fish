import { describe, it, expect } from 'vitest'
import { SceneManager } from '../../src/scenes/sceneManager'
import type { Scene, SceneId } from '../../src/scenes/types'

function fake(id: SceneId, log: string[], opts: { mountThrows?: boolean } = {}): Scene {
  return {
    id,
    mount() {
      log.push(`${id}:mount`)
      if (opts.mountThrows) throw new Error('boom')
    },
    start() { log.push(`${id}:start`) },
    stop() { log.push(`${id}:stop`) },
    unmount() { log.push(`${id}:unmount`) },
  }
}

function setup(opts: { threeDThrows?: boolean } = {}) {
  const log: string[] = []
  const mgr = new SceneManager({} as HTMLElement, {
    tank2d: () => fake('tank2d', log),
    aquarium3d: () => fake('aquarium3d', log, { mountThrows: opts.threeDThrows }),
  })
  return { log, mgr }
}

describe('SceneManager', () => {
  it('mounts and starts the first scene', () => {
    const { log, mgr } = setup()
    mgr.switchTo('tank2d')
    expect(log).toEqual(['tank2d:mount', 'tank2d:start'])
    expect(mgr.active()).toBe('tank2d')
  })

  it('stops and unmounts the old scene before mounting the new one', () => {
    const { log, mgr } = setup()
    mgr.switchTo('tank2d')
    mgr.switchTo('aquarium3d')
    expect(log).toEqual([
      'tank2d:mount', 'tank2d:start', 'tank2d:stop', 'tank2d:unmount', 'aquarium3d:mount', 'aquarium3d:start',
    ])
    expect(mgr.active()).toBe('aquarium3d')
  })

  it('does nothing when switching to the scene that is already active', () => {
    const { log, mgr } = setup()
    mgr.switchTo('tank2d')
    mgr.switchTo('tank2d')
    expect(log).toEqual(['tank2d:mount', 'tank2d:start'])
  })

  it('dispose stops and unmounts the active scene, and is safe to repeat', () => {
    const { log, mgr } = setup()
    mgr.switchTo('tank2d')
    mgr.dispose()
    mgr.dispose()
    expect(log).toEqual(['tank2d:mount', 'tank2d:start', 'tank2d:stop', 'tank2d:unmount'])
    expect(mgr.active()).toBeNull()
  })

  it('dispose with nothing active does not throw', () => {
    expect(() => setup().mgr.dispose()).not.toThrow()
  })

  it('leaves no scene active, and the old one fully torn down, when the new scene fails to mount', () => {
    const { log, mgr } = setup({ threeDThrows: true })
    mgr.switchTo('tank2d')
    expect(() => mgr.switchTo('aquarium3d')).toThrow('boom')
    expect(mgr.active()).toBeNull()
    expect(log).toContain('tank2d:unmount')
    expect(log).not.toContain('aquarium3d:start')
    expect(() => mgr.switchTo('tank2d')).not.toThrow()
    expect(mgr.active()).toBe('tank2d')
  })
})
