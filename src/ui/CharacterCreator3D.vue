<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import * as THREE from 'three'
import type { Game } from '../game/game'
import { QCharEngine, type QCharAction, type QCharConfig, type QCharRig } from '../scenes/shop3d/qCharEngine'

const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ done: []; close: [] }>()

const existing = (props.game.save.player as { qChar?: QCharConfig }).qChar
const baseCfg: QCharConfig = { ...QCharEngine.PRESETS[0], ...(existing ?? {}) }
const cfg = reactive<QCharConfig>({ ...baseCfg })
const aquariumName = ref(props.game.save.player.name)
const previewAction = ref<QCharAction>('idle')
const viewport = ref<HTMLElement | null>(null)

const ACTIONS: { id: QCharAction; label: string }[] = [
  { id: 'idle', label: '🧍 待機' },
  { id: 'walk', label: '🚶 走路' },
  { id: 'sit', label: '🪑 坐下' },
  { id: 'wave', label: '👋 揮手' },
  { id: 'photo', label: '📸 拍照' },
  { id: 'pet', label: '🤚 輕撫' },
  { id: 'drink', label: '🥤 喝飲料' },
  { id: 'cheer', label: '🎉 歡呼' },
]

const SKIN_COLORS = ['#ffe0c4', '#f7cba4', '#e8b082', '#c88c5c', '#8d5b3c']
const BODY_TYPES = [
  { id: 'standard', label: '標準比例' },
  { id: 'child', label: '萌系兒童' },
  { id: 'tall', label: '修長高挑' },
  { id: 'chubby', label: '圓潤討喜' },
]
const EYE_STYLES = [
  { id: 'sparkle', label: '亮晶晶眼' },
  { id: 'dot', label: '動森豆豆眼' },
  { id: 'happy', label: '彎月笑眼' },
  { id: 'wink', label: '俏皮眨眼' },
  { id: 'cool', label: '沉穩半睜' },
  { id: 'star', label: '閃耀星星眼' },
]
const MOUTH_STYLES = [
  { id: 'smile', label: '溫和微笑' },
  { id: 'open', label: '開心大笑' },
  { id: 'cat', label: '可愛貓咪嘴' },
  { id: 'tiny', label: '俏皮小嘴' },
]
const HAIR_STYLES = [
  { id: 'bob', label: '俏麗短鮑伯' },
  { id: 'short', label: '俐落短髮' },
  { id: 'parted', label: '中分微捲' },
  { id: 'ponytail', label: '活力高馬尾' },
  { id: 'twintails', label: '可愛雙馬尾' },
  { id: 'bun', label: '丸子頭' },
  { id: 'long', label: '柔順長直髮' },
]
const OUTFITS = [
  { id: 'aquarium_curator', label: '⚓ 館長海軍藍制服' },
  { id: 'diver_suit', label: '🤿 潛水員防寒衣' },
  { id: 'hoodie', label: '🧥 休閒連帽衫' },
  { id: 'dress', label: '👗 海濱洋裝' },
  { id: 'suit', label: '🎩 正式西裝' },
  { id: 'overalls', label: '👖 飼育員吊帶褲' },
]
const HATS = [
  { id: 'none', label: '無頭飾' },
  { id: 'sailor_hat', label: '⚓ 經典水手帽' },
  { id: 'whale_hood', label: '🐳 Q 版藍鯨頭套' },
  { id: 'beret', label: '🎨 畫家貝雷帽' },
  { id: 'cap', label: '🧢 海洋棒球帽' },
  { id: 'sunhat', label: '👒 草編遮陽帽' },
]
const GLASSES = [
  { id: 'none', label: '無眼鏡' },
  { id: 'round', label: '👓 金邊圓框' },
  { id: 'square', label: '黑框方鏡' },
  { id: 'shades', label: '🕶 墨鏡' },
]
const PROPS = [
  { id: 'none', label: '空手' },
  { id: 'feed_box', label: '🐟 魚飼料盒' },
  { id: 'sea_salt_drink', label: '🥤 海鹽飲料杯' },
  { id: 'whale_plush', label: '🐳 懷抱小鯨魚玩偶' },
  { id: 'camera', label: '📷 復古相機' },
]

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let rig: QCharRig | null = null
let raf = 0
let yaw = 0.25
let dragging: boolean = false
let lastX = 0
let lastTime = 0

function onStageDown(e: PointerEvent): void {
  dragging = true
  lastX = e.clientX
}
function onStageMove(e: PointerEvent): void {
  if (!dragging) return
  yaw += (e.clientX - lastX) * 0.012
  lastX = e.clientX
}
function onStageUp(): void {
  dragging = false
}

function rebuildPreview(): void {
  if (!scene) return
  if (rig) {
    scene.remove(rig.root)
    rig.dispose()
    rig = null
  }
  rig = QCharEngine.build(THREE, { ...cfg }, 'game')
  rig.root.rotation.y = yaw
  scene.add(rig.root)
}

function randomize(): void {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]
  cfg.bodyType = pick(BODY_TYPES).id
  cfg.skinColor = pick(SKIN_COLORS)
  cfg.eyeStyle = pick(EYE_STYLES).id
  cfg.mouthStyle = pick(MOUTH_STYLES).id
  cfg.hairStyle = pick(HAIR_STYLES).id
  cfg.hairColor = pick(['#2c1e16', '#5a3825', '#c88a4b', '#1e3a5f', '#7c3aed', '#e11d48'])
  cfg.outfitStyle = pick(OUTFITS).id
  cfg.hatStyle = pick(HATS).id
  cfg.prop = pick(PROPS).id
  cfg.blush = Math.random() < 0.7
  cfg.glasses = Math.random() < 0.7 ? 'none' : pick(GLASSES).id
  cfg.mustache = Math.random() < 0.1
}

function snapPortraitDataUrl(): string | undefined {
  if (!renderer || !scene || !camera || !rig) return undefined
  const prevW = renderer.domElement.width
  const prevH = renderer.domElement.height
  const prevRot = rig.root.rotation.y
  rig.root.rotation.y = 0
  QCharEngine.animate(rig, 'idle', 0, 0.016)
  // 依實際頭部位置與大小取景，各種體型的臉和帽子才都拍得進去
  rig.root.updateMatrixWorld(true)
  const head = rig.joints.headPivot
  const center = head ? head.localToWorld(new THREE.Vector3(0, 0.295, 0)) : new THREE.Vector3(0, 1.2, 0)
  const size = head ? head.getWorldScale(new THREE.Vector3()).y : 1
  camera.aspect = 1
  camera.position.set(center.x, center.y + 0.07 * size, center.z + 1.7 * size)
  camera.lookAt(center.x, center.y + 0.04 * size, center.z)
  camera.updateProjectionMatrix()
  renderer.setSize(256, 256, false)
  renderer.setClearColor(0x000000, 0)
  renderer.render(scene, camera)
  const url = renderer.domElement.toDataURL('image/png')
  // restore preview camera
  rig.root.rotation.y = prevRot
  renderer.setSize(prevW, prevH, false)
  camera.aspect = prevW / Math.max(1, prevH)
  camera.position.set(0, 1.05, 2.85)
  camera.lookAt(0, 0.78, 0)
  camera.updateProjectionMatrix()
  return url
}

function saveAndApply(): void {
  const portrait = snapPortraitDataUrl()
  const cleanName = aquariumName.value.trim() || '我的水族館'
  const cleanCfg: Record<string, unknown> = JSON.parse(JSON.stringify(cfg))
  props.game.apply((save) => ({
    ...save,
    player: {
      ...save.player,
      name: cleanName,
      avatar: save.player.avatar ?? 'keeper_01',
      qChar: cleanCfg,
      ...(portrait ? { qPortrait: portrait } : {}),
    },
  }))
  emit('done')
}

onMounted(() => {
  const host = viewport.value
  if (!host) return
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(host.clientWidth || 300, host.clientHeight || 360)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  host.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, (host.clientWidth || 300) / (host.clientHeight || 360), 0.1, 30)
  camera.position.set(0, 1.05, 2.85)
  camera.lookAt(0, 0.78, 0)

  scene.add(new THREE.HemisphereLight(0xdff4ff, 0x3b5978, 1.1))
  const key = new THREE.DirectionalLight(0xfff6e5, 1.35)
  key.position.set(2.5, 4.5, 3.5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x7cd4ff, 0.6)
  rim.position.set(-2.5, 2.5, -2.5)
  scene.add(rim)

  rebuildPreview()

  const tick = (t: number) => {
    raf = requestAnimationFrame(tick)
    const dt = lastTime ? Math.min(0.05, (t - lastTime) / 1000) : 0.016
    lastTime = t
    if (rig) {
      if (!dragging) yaw += dt * 0.35
      rig.root.rotation.y = yaw
      QCharEngine.animate(rig, previewAction.value, t / 1000, dt)
    }
    if (renderer && scene && camera) renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(tick)
})

watch(cfg, () => rebuildPreview(), { deep: true })

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  rig?.dispose()
  renderer?.dispose()
})
</script>

<template>
  <div class="cc-backdrop" role="dialog" aria-modal="true" aria-label="3D 館長創角與換裝" @click.self="emit('close')">
    <section class="cc-modal">
      <header class="cc-head">
        <div>
          <h2>✨ 3D 角色創角與換裝工坊</h2>
          <p>自由打造專屬角色形象（拖曳可 360° 預覽）・儲存後自動同步至 3D 場景與左上角頭像！</p>
        </div>
        <button type="button" class="cc-close" aria-label="關閉" @click="emit('close')">✕</button>
      </header>

      <div class="cc-body">
        <div class="cc-stage-wrap">
          <div
            ref="viewport"
            class="cc-viewport"
            @pointerdown="onStageDown"
            @pointermove="onStageMove"
            @pointerup="onStageUp"
            @pointerleave="onStageUp"
          ></div>
          <div class="cc-anims">
            <button v-for="a in ACTIONS" :key="a.id" type="button" :class="{ on: previewAction === a.id }" @click="previewAction = a.id">
              {{ a.label }}
            </button>
          </div>
        </div>

        <div class="cc-form">
          <label class="cc-row">
            <span>🏛 水族館名稱</span>
            <input v-model="aquariumName" type="text" maxlength="16" placeholder="輸入水族館名稱" />
          </label>

          <div class="cc-row">
            <span>🎨 膚色</span>
            <div class="cc-swatches">
              <button v-for="c in SKIN_COLORS" :key="c" type="button" class="swatch" :style="{ background: c }" :class="{ on: cfg.skinColor === c }" @click="cfg.skinColor = c"></button>
            </div>
          </div>

          <div class="cc-grid2">
            <label class="cc-row">
              <span>體型比例</span>
              <select v-model="cfg.bodyType">
                <option v-for="b in BODY_TYPES" :key="b.id" :value="b.id">{{ b.label }}</option>
              </select>
            </label>
            <label class="cc-row">
              <span>眼睛風格</span>
              <select v-model="cfg.eyeStyle">
                <option v-for="e in EYE_STYLES" :key="e.id" :value="e.id">{{ e.label }}</option>
              </select>
            </label>
            <label class="cc-row">
              <span>嘴巴表情</span>
              <select v-model="cfg.mouthStyle">
                <option v-for="m in MOUTH_STYLES" :key="m.id" :value="m.id">{{ m.label }}</option>
              </select>
            </label>
            <label class="cc-row">
              <span>髮型</span>
              <select v-model="cfg.hairStyle">
                <option v-for="h in HAIR_STYLES" :key="h.id" :value="h.id">{{ h.label }}</option>
              </select>
            </label>
          </div>

          <div class="cc-grid2">
            <label class="cc-row">
              <span>髮色</span>
              <input v-model="cfg.hairColor" type="color" />
            </label>
            <label class="cc-row">
              <span>服裝主色</span>
              <input v-model="cfg.shirtColor" type="color" />
            </label>
          </div>

          <label class="cc-row">
            <span>👔 服裝套裝</span>
            <select v-model="cfg.outfitStyle">
              <option v-for="o in OUTFITS" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>

          <div class="cc-grid2">
            <label class="cc-row">
              <span>👒 海洋頭飾</span>
              <select v-model="cfg.hatStyle">
                <option v-for="h in HATS" :key="h.id" :value="h.id">{{ h.label }}</option>
              </select>
            </label>
            <label class="cc-row">
              <span>🎒 手持道具</span>
              <select v-model="cfg.prop">
                <option v-for="p in PROPS" :key="p.id" :value="p.id">{{ p.label }}</option>
              </select>
            </label>
            <label class="cc-row">
              <span>👓 眼鏡</span>
              <select v-model="cfg.glasses">
                <option v-for="g in GLASSES" :key="g.id" :value="g.id">{{ g.label }}</option>
              </select>
            </label>
          </div>

          <div class="cc-checks">
            <label><input v-model="cfg.blush" type="checkbox" /> 腮紅</label>
            <label><input v-model="cfg.freckles" type="checkbox" /> 雀斑</label>
            <label><input v-model="cfg.mustache" type="checkbox" /> 小鬍子</label>
          </div>

          <div class="cc-footer">
            <button type="button" class="btn-rand" @click="randomize">🎲 隨機外觀</button>
            <button type="button" class="btn-save" @click="saveAndApply">✨ 儲存並套用</button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cc-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  background: rgba(4, 18, 32, 0.68);
  backdrop-filter: blur(8px);
  padding: 1rem;
}
.cc-modal {
  width: min(52rem, 96vw);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.1rem 1.25rem;
  border-radius: 22px;
  background: linear-gradient(155deg, rgba(11, 38, 64, 0.96), rgba(6, 22, 40, 0.97));
  border: 1px solid rgba(118, 214, 255, 0.42);
  box-shadow: 0 24px 60px rgba(0, 10, 24, 0.65);
  color: #eaf7ff;
  overflow: hidden;
}
.cc-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}
.cc-head h2 {
  margin: 0;
  font-size: 1.18rem;
}
.cc-head p {
  margin: 0.2rem 0 0;
  font-size: 0.8rem;
  color: #98d2ee;
}
.cc-close {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  border: 1px solid rgba(130, 214, 255, 0.35);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}
.cc-body {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 1rem;
  min-height: 0;
  overflow-y: auto;
}
@media (max-width: 720px) {
  .cc-body {
    grid-template-columns: 1fr;
  }
}
.cc-stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.cc-viewport {
  height: 21rem;
  border-radius: 16px;
  background: radial-gradient(circle at 50% 35%, rgba(56, 168, 232, 0.28), rgba(7, 25, 44, 0.82));
  border: 1px solid rgba(118, 214, 255, 0.28);
  cursor: grab;
  overflow: hidden;
}
.cc-viewport:active {
  cursor: grabbing;
}
.cc-anims {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.cc-anims button {
  border: 1px solid rgba(130, 214, 255, 0.3);
  background: rgba(255, 255, 255, 0.07);
  color: #d7f1ff;
  border-radius: 999px;
  padding: 0.24rem 0.56rem;
  font-size: 0.76rem;
  cursor: pointer;
}
.cc-anims button.on {
  background: linear-gradient(135deg, #27a8f0, #1675c4);
  border-color: #82dcff;
  color: #fff;
  font-weight: 700;
}
.cc-form {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  font-size: 0.84rem;
}
.cc-grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
.cc-row {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}
.cc-row span {
  font-size: 0.78rem;
  color: #a9dcf4;
}
.cc-row input[type='text'],
.cc-row select {
  padding: 0.38rem 0.6rem;
  border-radius: 10px;
  border: 1px solid rgba(130, 214, 255, 0.32);
  background: rgba(5, 20, 36, 0.8);
  color: #eef9ff;
  font: inherit;
}
.cc-row input[type='color'] {
  width: 100%;
  height: 2rem;
  border: 1px solid rgba(130, 214, 255, 0.32);
  border-radius: 10px;
  background: transparent;
  cursor: pointer;
}
.cc-swatches {
  display: flex;
  gap: 0.45rem;
}
.swatch {
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  cursor: pointer;
}
.swatch.on {
  border-color: #ffd573;
  box-shadow: 0 0 0 2px rgba(255, 213, 115, 0.4);
}
.cc-checks {
  display: flex;
  gap: 1rem;
  font-size: 0.82rem;
}
.cc-footer {
  margin-top: auto;
  padding-top: 0.4rem;
  display: flex;
  gap: 0.5rem;
}
.btn-rand {
  flex: 1;
  border: 1px solid rgba(130, 214, 255, 0.38);
  background: rgba(255, 255, 255, 0.08);
  color: #e6f7ff;
  border-radius: 999px;
  padding: 0.5rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.btn-save {
  flex: 1.6;
  border: 0;
  background: linear-gradient(135deg, #27c6e0, #1482c8);
  color: #fff;
  border-radius: 999px;
  padding: 0.5rem 1rem;
  font-weight: 700;
  cursor: pointer;
}
</style>
