<script setup lang="ts">
import type { Goal, GoalProgress } from '../game/goals'

defineProps<{ goal: Goal; progress: GoalProgress }>()
defineEmits<{ claim: [] }>()
</script>

<template>
  <section class="goal" :class="{ done: progress.done }" aria-label="目前目標">
    <div class="text">
      <strong>🎯 {{ goal.text }}</strong>
      <span class="count">{{ progress.have }} / {{ progress.need }}</span>
      <small v-if="!progress.done">{{ goal.hint }}</small>
    </div>
    <button v-if="progress.done" type="button" @click="$emit('claim')">領取 🪙{{ goal.reward }}</button>
    <span v-else class="reward">獎勵 🪙{{ goal.reward }}</span>
  </section>
</template>

<style scoped>
.goal {
  pointer-events: auto;
  align-self: center;
  max-width: min(94vw, 560px);
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.32rem 0.9rem;
  background: rgba(255, 249, 230, 0.86);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1.5px solid rgba(217, 166, 115, 0.45);
  border-radius: 999px;
  box-shadow: 0 4px 14px rgba(24, 52, 78, 0.12);
  font-size: 0.86rem;
}
.goal.done {
  background: rgba(228, 247, 225, 0.92);
  border-color: #7cc476;
}
.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.1rem 0.5rem;
}
.count {
  color: #8a6d00;
  font-variant-numeric: tabular-nums;
}
.text small {
  flex-basis: 100%;
  color: #7a6a3a;
  font-size: 0.78rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.reward {
  white-space: nowrap;
  color: #8a6d00;
  font-size: 0.8rem;
}
button {
  border: 0;
  border-radius: 999px;
  padding: 0.35rem 0.9rem;
  background: var(--accent);
  color: #fff;
  font: inherit;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
</style>
