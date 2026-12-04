<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Game } from './game/game'
import { SceneManager } from './scenes/sceneManager'
import { Tank2DScene } from './scenes/tank2d/Tank2DScene'
import { Aquarium3DScene } from './scenes/aquarium3d/Aquarium3DScene'
import type { SceneId } from './scenes/types'

const props = defineProps<{ game: Game }>()

const container = ref<HTMLElement | null>(null)
const active = ref<SceneId>('tank2d')
const name = ref(props.game.save.player.name)
const coins = ref(props.game.save.player.coins)
let manager: SceneManager | null = null
let timer = 0

function show(id: SceneId): void {
  manager?.switchTo(id)
  active.value = id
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
        <button type="button" :class="{ on: active === 'tank2d' }" @click="show('tank2d')">2D 魚缸</button>
        <button type="button" :class="{ on: active === 'aquarium3d' }" @click="show('aquarium3d')">3D 水族館</button>
      </nav>
    </header>
    <main ref="container" class="stage"></main>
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
</style>
