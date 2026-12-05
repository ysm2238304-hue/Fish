<script setup lang="ts">
import { computed } from 'vue'
import { GROUND_PRICE } from '../data/economy'
import { CHARM_CAP, MAX_FURNITURE, furnitureById } from '../data/furniture'
import { RETILE_GROUNDS, type Ground } from '../scenes/shop3d/plaza'
import { ZONES, type Zone } from '../data/types'
import { ZONE_LABELS } from '../scenes/tank2d/layout'

const props = defineProps<{ itemId: string | null; tile: Ground | null; zone: Zone; stock: Record<string, number>; charm: number; placed: number }>()
const emit = defineEmits<{ pick: [id: string]; organize: []; rotate: []; tile: [ground: Ground]; zone: [zone: Zone]; done: [] }>()

const TILE_NAMES: Record<Ground, string> = { lobby: '大廳磚', compass: '羅盤磚', wave: '波浪磚', plaza: '廣場石磚', whale: '鯨魚磚', pool: '淺水池磚', path: '花園步道', grass: '草地', wood: '木地板', waterfront: '海岸磚' }

const holding = computed(() => (props.itemId ? furnitureById(props.itemId)?.name : undefined))
const isTank = computed(() => !props.tile && !!props.itemId && !!furnitureById(props.itemId)?.tank)
const chips = computed(() =>
  Object.entries(props.stock)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => ({ id, name: furnitureById(id)?.name ?? id, n })),
)
</script>

<template>
  <aside class="build" aria-label="佈置模式">
    <p v-if="tile" class="line">
      <strong>鋪地磚：{{ TILE_NAMES[tile] }}</strong>
      <span>點廣場上的一格（6 公尺見方）換地磚，每格 {{ GROUND_PRICE }} 幣・Esc 離開</span>
    </p>
    <p v-else class="line">
      <strong>{{ holding ? `佈置：${holding}` : '整理：點家具拿起來移動' }}</strong>
      <span>左鍵{{ holding ? '放置' : '拿起／放下' }}・R 旋轉・右鍵收回・Esc 離開</span>
    </p>
    <p v-if="isTank" class="line zones" role="group" aria-label="這個缸放哪一區的魚">
      <span>這個缸放哪一區的魚（Z 切換）：</span>
      <button v-for="z in ZONES" :key="z" type="button" :class="{ on: z === zone }" :aria-pressed="z === zone" @click="emit('zone', z)">{{ ZONE_LABELS[z] }}</button>
    </p>
    <p class="line nums" role="status">魅力 {{ Math.min(charm, CHARM_CAP) }}/{{ CHARM_CAP }}　家具 {{ placed }}/{{ MAX_FURNITURE }}</p>
    <div class="chips">
      <button v-for="c in chips" :key="c.id" type="button" :class="{ on: c.id === itemId && !tile }" @click="emit('pick', c.id)">{{ c.name }} ×{{ c.n }}</button>
      <button v-if="!tile" type="button" title="旋轉 15° (快捷鍵 R)" @click="emit('rotate')">↺ 旋轉</button>
      <button v-if="holding || tile" type="button" @click="emit('organize')">整理</button>
      <button v-for="g in RETILE_GROUNDS" :key="g" type="button" :class="{ on: g === tile }" :title="`每格 ${GROUND_PRICE} 幣`" @click="emit('tile', g)">地磚・{{ TILE_NAMES[g] }}</button>
      <button type="button" class="done" @click="emit('done')">完成</button>
    </div>
  </aside>
</template>

<style scoped>
.build {
  position: absolute;
  left: 50%;
  bottom: 0.8rem;
  transform: translateX(-50%);
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  max-width: min(46rem, 94vw);
  padding: 0.5rem 0.8rem;
  background: rgba(246, 251, 253, 0.94);
  border: 1px solid var(--water-deep);
  border-radius: 14px;
  box-shadow: 0 4px 18px rgba(20, 60, 90, 0.2);
  font-size: 0.9rem;
}
.line {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 0.8rem;
  align-items: baseline;
}
.line span {
  opacity: 0.7;
  font-size: 0.82rem;
}
.zones {
  align-items: center;
}
.nums {
  opacity: 0.85;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
button {
  border: 1px solid var(--water-deep);
  background: var(--paper);
  color: var(--ink);
  border-radius: 999px;
  padding: 0.25rem 0.75rem;
  font: inherit;
  cursor: pointer;
}
button.on {
  background: var(--water-deep);
  color: #fff;
}
.done {
  margin-left: auto;
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
</style>
