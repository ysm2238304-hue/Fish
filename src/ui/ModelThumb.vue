<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { getFurnitureThumb, peekFurnitureThumb } from '../scenes/shop3d/thumbRenderer'

const props = defineProps<{
  itemId: string
  fallback?: string
  size?: number
}>()

const src = ref<string>(peekFurnitureThumb(props.itemId) ?? '')

async function load(id: string): Promise<void> {
  const hit = peekFurnitureThumb(id)
  if (hit) {
    src.value = hit
    return
  }
  src.value = ''
  const url = await getFurnitureThumb(id)
  if (props.itemId === id && url) src.value = url
}

onMounted(() => void load(props.itemId))
watch(() => props.itemId, (id) => void load(id))
</script>

<template>
  <span class="mthumb" :style="{ width: `${size ?? 72}px`, height: `${size ?? 72}px` }">
    <img v-if="src" :src="src" :alt="itemId" class="mthumb-img" draggable="false" />
    <span v-else class="mthumb-fb" aria-hidden="true">{{ fallback ?? '📦' }}</span>
  </span>
</template>

<style scoped>
.mthumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}
.mthumb-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 3px 5px rgba(0, 12, 28, 0.45));
}
.mthumb-fb {
  font-size: 1.8rem;
  opacity: 0.72;
}
</style>
