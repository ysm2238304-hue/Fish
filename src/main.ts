import { createApp } from 'vue'
import App from './App.vue'
import { Game } from './game/game'
import { loadOrCreate } from './game/newSave'
import { startAutosave } from './game/autosave'
import { describeStartupError } from './game/startup'
import { LocalSaveStore, defaultStorage } from './storage/localStore'
import { getTheme, themeToCssVars } from './theme/themeConfig'

async function boot(): Promise<void> {
  const root = document.getElementById('app')
  if (!root) return

  for (const [name, value] of Object.entries(themeToCssVars(getTheme('ocean-blue')))) {
    document.documentElement.style.setProperty(name, value)
  }

  const store = new LocalSaveStore(defaultStorage())
  const now = Date.now()
  let save
  try {
    save = await loadOrCreate(store, now)
  } catch (e) {
    root.textContent = describeStartupError(e)
    root.style.cssText = 'padding:2rem;font:16px system-ui;color:var(--ink)'
    return
  }

  const game = new Game(save, now)
  startAutosave({ store, getSave: (t) => game.snapshot(t) })
  createApp(App, { game }).mount(root)
}

void boot()
