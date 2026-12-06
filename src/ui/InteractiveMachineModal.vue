<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Game } from '../game/game'
import type { MedallionKind } from '../storage/types'
import { MACHINE_STATE_LABELS, MACHINE_STATE_ORDER, type MachineState } from '../scenes/minigames/MachineFSM'
import {
  MACHINE_COSTS,
  MACHINE_TITLES,
  addPlushToShelf,
  getInteractiveResults,
  pinPolaroidToWall,
  unlockMedallion,
  type MachineKind,
} from '../scenes/minigames/interactiveResults'
import { InteractiveStage, type PhotoTheme } from '../scenes/minigames/InteractiveStage'

const props = defineProps<{
  game: Game
  initialKind: MachineKind
}>()

const emit = defineEmits<{
  close: []
  updated: []
  say: [msg: string]
}>()

const kind = ref<MachineKind>(props.initialKind)
const stageHost = ref<HTMLElement | null>(null)
const state = ref<MachineState>('IDLE')
const tip = ref('載入 3D 互動機台中...')
const selectedPattern = ref<MedallionKind>('whale')
const photoTheme = ref<PhotoTheme>('jelly')
const crownOn = ref(true)
const glassesOn = ref(true)
const lastPhotoUrl = ref('')
const roundDone = ref(false)
const stageReady = ref(false)
const developPct = ref(0)

let stage: InteractiveStage | null = null

const cost = computed(() => MACHINE_COSTS[kind.value])
const coins = computed(() => props.game.save.player.coins)

function mountStage(): void {
  stage?.dispose()
  stage = null
  if (!stageHost.value) return
  state.value = 'IDLE'
  roundDone.value = false
  stageReady.value = false
  developPct.value = 0
  lastPhotoUrl.value = ''
  const results = getInteractiveResults(props.game.save)
  stage = new InteractiveStage(stageHost.value, kind.value, results, {
    onReady: () => {
      stageReady.value = true
    },
    onDevelopProgress: (pct) => {
      developPct.value = pct
    },
    onState: (s) => {
      state.value = s
    },
    onTip: (t) => {
      tip.value = t
    },
    onClawResult: (toyId, toyName) => {
      roundDone.value = true
      if (toyId) {
        props.game.apply((s) => addPlushToShelf(s, toyId))
        emit('updated')
        emit('say', `🧸 夾到「${toyName}」並擺上 3D 戰利品架！`)
      }
    },
    onFeedResult: (coinsEarned) => {
      roundDone.value = true
      props.game.apply((s) => ({ ...s, player: { ...s.player, coins: s.player.coins + coinsEarned } }))
      emit('updated')
      emit('say', `🐠 3D 小魚群開心吃完飼料！（+${coinsEarned} 金幣）`)
    },
    onMedallionResult: (medKind, label) => {
      roundDone.value = true
      props.game.apply((s) => unlockMedallion(s, medKind))
      emit('updated')
      emit('say', `🪙 壓製完成「${label}」並嵌進 3D 紀念幣展示板！`)
    },
    onPhotoResult: (dataUrl, theme) => {
      roundDone.value = true
      lastPhotoUrl.value = dataUrl
      props.game.apply((s) => pinPolaroidToWall(s, dataUrl, theme))
      emit('updated')
      emit('say', '📸 真實 3D 拍立得已釘上軟木照片牆！')
    },
  })
}

function onInsertCoin(): void {
  if (!stage || !stageReady.value || state.value !== 'IDLE') return
  if (props.game.save.player.coins < cost.value) {
    tip.value = `金幣不足（需要 ${cost.value} 金幣）`
    return
  }
  props.game.apply((s) => ({ ...s, player: { ...s.player, coins: Math.max(0, s.player.coins - cost.value) } }))
  emit('updated')
  stage.insertCoin()
}

function pickPattern(k: MedallionKind): void {
  selectedPattern.value = k
  stage?.selectMedallionPattern(k)
}

function pickTheme(t: PhotoTheme): void {
  photoTheme.value = t
  stage?.setPhotoTheme(t)
}

function syncBoothProps(): void {
  stage?.toggleBoothProps(crownOn.value, glassesOn.value)
}

function downloadPhoto(): void {
  if (!lastPhotoUrl.value) return
  const a = document.createElement('a')
  a.href = lastPhotoUrl.value
  a.download = `aquarium-polaroid-${Date.now()}.png`
  a.click()
}

function setMove(x: number, z: number): void {
  if (stage) stage.moveInput = { x, z }
}

function setCrank(held: boolean): void {
  if (stage) stage.crankHeld = held
}

function onKeyDown(ev: KeyboardEvent): void {
  if (ev.key === 'Escape') {
    emit('close')
    return
  }
  if (!stage) return
  if (kind.value === 'claw' && state.value === 'OPERATE') {
    if (ev.key === 'ArrowLeft' || ev.key.toLowerCase() === 'a') stage.moveInput.x = -1
    if (ev.key === 'ArrowRight' || ev.key.toLowerCase() === 'd') stage.moveInput.x = 1
    if (ev.key === 'ArrowUp' || ev.key.toLowerCase() === 'w') stage.moveInput.z = -1
    if (ev.key === 'ArrowDown' || ev.key.toLowerCase() === 's') stage.moveInput.z = 1
    if (ev.key === ' ') {
      ev.preventDefault()
      stage.triggerClawDrop()
    }
  }
}

function onKeyUp(ev: KeyboardEvent): void {
  if (!stage) return
  if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(ev.key)) stage.moveInput.x = 0
  if (['ArrowUp', 'ArrowDown', 'w', 's', 'W', 'S'].includes(ev.key)) stage.moveInput.z = 0
}

function onGlobalPointerUp(): void {
  if (stage) stage.crankHeld = false
}

watch(kind, () => mountStage())

onMounted(() => {
  mountStage()
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('pointerup', onGlobalPointerUp)
  window.addEventListener('pointercancel', onGlobalPointerUp)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('pointerup', onGlobalPointerUp)
  window.removeEventListener('pointercancel', onGlobalPointerUp)
  stage?.dispose()
})
</script>

<template>
  <div class="im-backdrop" role="dialog" aria-modal="true" :aria-label="MACHINE_TITLES[kind]">
    <div class="im-shell">
      <header class="im-top">
        <div class="im-tabs">
          <button
            v-for="k in (['claw', 'feed', 'coin_press', 'photo_booth'] as MachineKind[])"
            :key="k"
            type="button"
            :class="{ on: kind === k }"
            @click="kind = k"
          >
            {{ MACHINE_TITLES[k] }}
          </button>
        </div>
        <div class="im-meta">
          <span class="im-coin">🪙 {{ coins }}</span>
          <button type="button" class="im-close" @click="emit('close')">✕ 返回展館</button>
        </div>
      </header>

      <div class="im-fsm">
        <span v-for="(s, idx) in MACHINE_STATE_ORDER" :key="s" class="fsm-pill" :class="{ active: s === state }">
          {{ idx + 1 }}. {{ MACHINE_STATE_LABELS[s] }}
        </span>
      </div>

      <div ref="stageHost" class="im-canvas"></div>

      <footer class="im-bar">
        <p class="im-tip">{{ tip }}</p>
        <div class="im-controls">
          <!-- IDLE: Pattern selector for Coin Press + Insert Coin -->
          <template v-if="state === 'IDLE'">
            <div v-if="kind === 'coin_press'" class="sub-grp">
              <button v-for="p in (['whale', 'jelly', 'penguin', 'turtle'] as MedallionKind[])" :key="p" type="button" :class="{ on: selectedPattern === p }" @click="pickPattern(p)">
                {{ p === 'whale' ? '🐋 藍鯨' : p === 'jelly' ? '🪼 水母' : p === 'penguin' ? '🐧 企鵝' : '🐢 海龜' }}
              </button>
            </div>
            <button type="button" class="primary" :disabled="!stageReady" @click="onInsertCoin">
              {{ stageReady ? `🪙 投入代幣（${cost} 幣）` : '⏳ 載入 3D 機台中...' }}
            </button>
          </template>

          <!-- OPERATE: Machine-specific real controls -->
          <template v-else-if="state === 'OPERATE'">
            <template v-if="kind === 'claw'">
              <div class="pad">
                <button type="button" @pointerdown="setMove(-1, 0)" @pointerup="setMove(0, 0)" @pointerleave="setMove(0, 0)">⬅</button>
                <button type="button" @pointerdown="setMove(0, -1)" @pointerup="setMove(0, 0)" @pointerleave="setMove(0, 0)">⬆</button>
                <button type="button" @pointerdown="setMove(0, 1)" @pointerup="setMove(0, 0)" @pointerleave="setMove(0, 0)">⬇</button>
                <button type="button" @pointerdown="setMove(1, 0)" @pointerup="setMove(0, 0)" @pointerleave="setMove(0, 0)">➡</button>
              </div>
              <button type="button" class="primary" @click="stage?.triggerClawDrop()">🕹️ 下爪！（Space）</button>
            </template>

            <template v-else-if="kind === 'feed'">
              <button type="button" class="primary" @click="stage?.turnFeedKnob()">🔄 旋轉 120° 棘輪旋鈕</button>
            </template>

            <template v-else-if="kind === 'photo_booth'">
              <div class="sub-grp">
                <button type="button" :class="{ on: photoTheme === 'jelly' }" @click="pickTheme('jelly')">🪼 水母</button>
                <button type="button" :class="{ on: photoTheme === 'coral' }" @click="pickTheme('coral')">🪸 珊瑚</button>
                <button type="button" :class="{ on: photoTheme === 'polar' }" @click="pickTheme('polar')">❄️ 極地</button>
                <button type="button" :class="{ on: crownOn }" @click="crownOn = !crownOn; syncBoothProps()">👑 皇冠</button>
                <button type="button" :class="{ on: glassesOn }" @click="glassesOn = !glassesOn; syncBoothProps()">🕶️ 墨鏡</button>
              </div>
              <button type="button" class="primary" @click="stage?.snapPhoto()">📸 3-2-1 閃光拍照！</button>
            </template>
          </template>

          <!-- CLIMAX: Coin press crank hold or tap -->
          <template v-else-if="state === 'CLIMAX' && kind === 'coin_press'">
            <button
              type="button"
              class="primary"
              @pointerdown="setCrank(true); stage?.crankPulse()"
              @pointerup="setCrank(false)"
            >
              ⚙️ 按住或連點「手搖壓幣」！
            </button>
          </template>

          <!-- STORE_RESULT: Feed scatter / Polaroid shake / Play again -->
          <template v-else-if="state === 'STORE_RESULT'">
            <button v-if="kind === 'feed' && !roundDone" type="button" class="primary" @click="stage?.scatterFeedToPool()">🍤 灑入 3D 魚池餵小魚！</button>
            <button v-if="kind === 'photo_booth' && !roundDone" type="button" class="primary" :disabled="developPct >= 100" @click="stage?.shakeDevelop()">
              {{ developPct >= 100 ? '📌 正在釘上軟木牆...' : `👋 甩乾顯影（${developPct}%）` }}
            </button>
            <button v-if="lastPhotoUrl" type="button" @click="downloadPhoto">⬇️ 下載拍立得 PNG</button>
            <button v-if="roundDone" type="button" class="primary" @click="roundDone = false; stage?.playAgain()">🔁 再玩一次</button>
          </template>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.im-backdrop {
  position: fixed;
  inset: 0;
  z-index: 65;
  background: rgba(5, 18, 34, 0.82);
  backdrop-filter: blur(8px);
  display: grid;
  place-items: center;
  padding: 0.75rem;
}
.im-shell {
  width: min(64rem, 96vw);
  height: min(44rem, 92vh);
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  overflow: hidden;
  background: #0d253d;
  border: 1.5px solid rgba(118, 214, 255, 0.48);
  box-shadow: 0 24px 64px rgba(0, 10, 24, 0.72);
  color: #eef8ff;
}
.im-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.55rem 0.85rem;
  background: rgba(8, 26, 46, 0.94);
  border-bottom: 1px solid rgba(118, 214, 255, 0.24);
}
.im-tabs,
.im-meta,
.sub-grp,
.pad,
.im-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}
.im-coin {
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: rgba(255, 209, 92, 0.2);
  border: 1px solid rgba(255, 213, 115, 0.55);
  color: #ffe79e;
  font-weight: 700;
  font-size: 0.86rem;
}
.im-fsm {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.3rem;
  padding: 0.35rem 0.6rem;
  background: rgba(12, 36, 62, 0.9);
  border-bottom: 1px solid rgba(118, 214, 255, 0.16);
}
.fsm-pill {
  padding: 0.14rem 0.52rem;
  border-radius: 999px;
  font-size: 0.72rem;
  color: #8cc4e2;
  background: rgba(255, 255, 255, 0.06);
}
.fsm-pill.active {
  background: linear-gradient(135deg, #2fb8ff, #1b86d6);
  color: #fff;
  font-weight: 700;
}
.im-canvas {
  flex: 1;
  min-height: 14rem;
  position: relative;
  overflow: hidden;
}
.im-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.65rem 0.9rem;
  background: rgba(8, 26, 46, 0.96);
  border-top: 1px solid rgba(118, 214, 255, 0.26);
}
.im-tip {
  margin: 0;
  font-size: 0.88rem;
  color: #cbeeff;
}
button {
  border: 1px solid rgba(130, 214, 255, 0.36);
  background: rgba(255, 255, 255, 0.09);
  color: #eaf8ff;
  border-radius: 999px;
  padding: 0.34rem 0.78rem;
  font: inherit;
  font-size: 0.82rem;
  cursor: pointer;
}
button.on {
  background: linear-gradient(135deg, #27a8f0, #1675c4);
  border-color: #82dcff;
  color: #fff;
  font-weight: 700;
}
button.primary {
  background: linear-gradient(135deg, #f6b93b, #e58e26);
  border-color: #ffd573;
  color: #241300;
  font-weight: 800;
  padding: 0.42rem 1rem;
}
.im-close {
  background: rgba(255, 96, 130, 0.22);
  border-color: rgba(255, 138, 165, 0.55);
}
</style>
