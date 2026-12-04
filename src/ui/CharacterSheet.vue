<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { assetUrl } from '../data/assets'
import { KEEPERS, MAX_NAME_LENGTH } from '../data/keepers'
import { createCharacter, describeCharacterError, setOutfit } from '../game/character'
import { outfitKey, outfitsFor } from '../data/outfits'
import { starsFor } from '../game/orders'
import type { Game } from '../game/game'

const props = defineProps<{ game: Game; required: boolean }>()
const emit = defineEmits<{ done: []; close: [] }>()

const name = ref(props.game.save.player.name)
const avatar = ref<string | null>(props.game.save.player.avatar)
const outfit = ref<string | null>(props.game.save.player.outfit ?? null)
const stars = starsFor(props.game.save.reputation)
const outfits = computed(() => outfitsFor(avatar.value))
const error = ref('')
watch(avatar, (a) => {
  if (a !== props.game.save.player.avatar) outfit.value = null // an outfit belongs to its keeper
})

function submit(): void {
  try {
    props.game.apply((s) => setOutfit(createCharacter(s, name.value, avatar.value ?? ''), outfit.value))
  } catch (e) {
    error.value = describeCharacterError(e)
    return
  }
  emit('done')
}
</script>

<template>
  <section class="sheet" role="dialog" aria-label="創角">
    <form class="body" @submit.prevent="submit">
      <h2>{{ required ? '歡迎來到水族館！' : '修改館長' }}</h2>
      <label>
        水族館的名字（最多 {{ MAX_NAME_LENGTH }} 個字）
        <input v-model="name" type="text" autocomplete="off" />
      </label>
      <fieldset>
        <legend>選一位館長</legend>
        <div class="grid">
          <button
            v-for="k in KEEPERS"
            :key="k.id"
            type="button"
            :class="{ on: avatar === k.id }"
            :aria-pressed="avatar === k.id"
            :aria-label="k.id"
            @click="avatar = k.id"
          >
            <img :src="assetUrl(k.file)" alt="" />
          </button>
        </div>
      </fieldset>
      <fieldset v-if="outfits.length">
        <legend>服裝（口碑星等越高，解鎖越多）</legend>
        <div class="outfits">
          <button type="button" :class="{ on: outfit === null }" :aria-pressed="outfit === null" @click="outfit = null">原本的樣子</button>
          <button
            v-for="o in outfits"
            :key="o.id"
            type="button"
            :class="{ on: outfit === o.id, locked: stars < o.minStars }"
            :aria-pressed="outfit === o.id"
            :disabled="stars < o.minStars"
            @click="outfit = o.id"
          >
            <img :src="assetUrl(`characters/${outfitKey(avatar ?? '', o.id)}.webp`)" alt="" />
            <span>{{ o.zh }}</span>
            <small v-if="stars < o.minStars">🔒 {{ o.minStars }}★</small>
          </button>
        </div>
      </fieldset>
      <p class="error" role="alert">{{ error }}</p>
      <div class="actions">
        <button type="submit" class="primary">{{ required ? '開始' : '完成' }}</button>
        <button v-if="!required" type="button" @click="emit('close')">取消</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(36, 68, 92, 0.55);
  z-index: 10;
}
.body {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  width: min(100%, 26rem);
  max-height: 100%;
  overflow: auto;
  padding: 1rem;
  background: var(--paper);
  border-radius: 14px;
}
h2 {
  margin: 0;
  font-size: 1.2rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.9rem;
}
input {
  font: inherit;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--water-deep);
  border-radius: 8px;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
}
legend {
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.4rem;
}
.grid button {
  padding: 0.15rem;
  border: 2px solid transparent;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
}
.grid button.on {
  border-color: var(--accent);
  background: #ffeef1;
}
.grid img {
  width: 100%;
  display: block;
}
.error {
  margin: 0;
  min-height: 1.2em;
  color: #a0344a;
  font-size: 0.9rem;
}
.actions {
  display: flex;
  gap: 0.5rem;
}
.actions button {
  border: 1px solid var(--water-deep);
  background: var(--paper);
  color: var(--ink);
  border-radius: 999px;
  padding: 0.4rem 1.1rem;
  font: inherit;
  cursor: pointer;
}
.actions .primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.outfits {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.4rem;
}
.outfits button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  padding: 0.3rem;
  border: 2px solid transparent;
  border-radius: 10px;
  background: #fff;
  font: inherit;
  font-size: 0.8rem;
  color: var(--ink);
  cursor: pointer;
}
.outfits button.on {
  border-color: var(--accent);
}
.outfits button.locked {
  opacity: 0.5;
  cursor: default;
}
.outfits img {
  width: 100%;
  max-width: 4.5rem;
  aspect-ratio: 1;
  object-fit: contain;
}
</style>
