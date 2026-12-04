<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Game } from './game/game'
import { exportSaveCode, importSaveCode } from './game/saveTransfer'
import { describeImportError } from './game/startup'
import type { SaveStore } from './storage/types'
import { SceneManager } from './scenes/sceneManager'
import { Tank2DScene } from './scenes/tank2d/Tank2DScene'
import { Aquarium3DScene } from './scenes/aquarium3d/Aquarium3DScene'
import type { SceneId } from './scenes/types'

const props = defineProps<{ game: Game; store: SaveStore; saveStatus: { failed: boolean } }>()

const container = ref<HTMLElement | null>(null)
const active = ref<SceneId>('tank2d')
const name = ref(props.game.save.player.name)
const coins = ref(props.game.save.player.coins)
const showBackup = ref(false)
const exportCode = ref('')
const importText = ref('')
const message = ref('')
let manager: SceneManager | null = null
let timer = 0

function show(id: SceneId): void {
  manager?.switchTo(id)
  active.value = id
}

function openBackup(): void {
  exportCode.value = exportSaveCode(props.game, Date.now())
  message.value = ''
  showBackup.value = true
}

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard.writeText(exportCode.value)
    message.value = '已複製代碼。'
  } catch {
    message.value = '無法自動複製，請長按代碼文字，手動選取後複製。'
  }
}

async function doImport(): Promise<void> {
  const code = importText.value.trim()
  if (!code) {
    message.value = '請先貼上存檔代碼。'
    return
  }
  if (!window.confirm('匯入會覆蓋目前的進度，確定嗎？')) return
  try {
    await importSaveCode(code, props.game, props.store, Date.now())
    name.value = props.game.save.player.name
    coins.value = props.game.save.player.coins
    exportCode.value = exportSaveCode(props.game, Date.now())
    importText.value = ''
    message.value = '已匯入，進度已更新。'
  } catch (e) {
    message.value = describeImportError(e)
  }
}

onMounted(() => {
  if (!container.value) return
  manager = new SceneManager(container.value, {
    tank2d: () => new Tank2DScene(props.game),
    aquarium3d: () => new Aquarium3DScene(),
  })
  show('tank2d')
  timer = window.setInterval(() => {
    props.game.tick(Date.now())
    name.value = props.game.save.player.name
    coins.value = props.game.save.player.coins
  }, 1000)
})

onBeforeUnmount(() => {
  window.clearInterval(timer)
  manager?.dispose()
})
</script>

<template>
  <div class="shell">
    <header class="bar">
      <strong class="title">{{ name }}</strong>
      <span class="coins" aria-label="金幣">🪙 {{ coins }}</span>
      <nav class="tabs">
        <button type="button" :class="{ on: active === 'tank2d' }" :aria-pressed="active === 'tank2d'" @click="show('tank2d')">2D 魚缸</button>
        <button type="button" :class="{ on: active === 'aquarium3d' }" :aria-pressed="active === 'aquarium3d'" @click="show('aquarium3d')">3D 水族館</button>
        <button type="button" @click="openBackup">存檔</button>
      </nav>
    </header>
    <div v-if="saveStatus.failed" class="warn" role="alert">
      ⚠ 目前無法儲存進度（瀏覽器的儲存空間被封鎖或已滿）。關閉頁面後進度可能會消失，請到「存檔」複製備份代碼。
    </div>
    <main ref="container" class="stage"></main>
    <section v-if="showBackup" class="sheet" role="dialog" aria-label="存檔備份">
      <div class="sheet-body">
        <h2>存檔備份</h2>
        <label>
          匯出代碼（存好這串文字，換手機或清除資料後可匯入）
          <textarea readonly rows="4" :value="exportCode" @focus="($event.target as HTMLTextAreaElement).select()"></textarea>
        </label>
        <button type="button" @click="copyCode">複製代碼</button>
        <label>
          匯入代碼
          <textarea v-model="importText" rows="4" placeholder="貼上以 FISH1. 開頭的代碼"></textarea>
        </label>
        <button type="button" @click="doImport">匯入</button>
        <p class="msg" role="status">{{ message }}</p>
        <button type="button" class="close" @click="showBackup = false">關閉</button>
      </div>
    </section>
  </div>
</template>

<style>
html,
body,
#app {
  height: 100%;
  margin: 0;
}
body {
  background: var(--paper);
  color: var(--ink);
  font-family: system-ui, -apple-system, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif;
}
</style>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  height: 100dvh;
}
.bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding: 0.5rem 0.75rem;
  background: var(--paper);
  border-bottom: 1px solid var(--water-deep);
}
.title {
  font-size: 1.1rem;
}
.coins {
  margin-right: auto;
}
.tabs {
  display: flex;
  gap: 0.5rem;
}
.tabs button {
  border: 1px solid var(--water-deep);
  background: var(--paper);
  color: var(--ink);
  border-radius: 999px;
  padding: 0.35rem 0.9rem;
  font: inherit;
  cursor: pointer;
}
.tabs button.on {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.stage {
  flex: 1;
  min-height: 0;
  position: relative;
}
.warn {
  padding: 0.5rem 0.75rem;
  background: #fff3cd;
  color: #5c4400;
  font-size: 0.9rem;
}
.sheet {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(36, 68, 92, 0.45);
}
.sheet-body {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  width: min(100%, 28rem);
  max-height: 100%;
  overflow: auto;
  padding: 1rem;
  background: var(--paper);
  border-radius: 12px;
}
.sheet-body h2 {
  margin: 0;
  font-size: 1.1rem;
}
.sheet-body label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.9rem;
}
.sheet-body textarea {
  font: 0.8rem ui-monospace, monospace;
  word-break: break-all;
}
.sheet-body button {
  align-self: flex-start;
  border: 1px solid var(--water-deep);
  background: var(--paper);
  color: var(--ink);
  border-radius: 999px;
  padding: 0.35rem 0.9rem;
  font: inherit;
  cursor: pointer;
}
.msg {
  margin: 0;
  min-height: 1.2em;
  font-size: 0.9rem;
}
</style>
