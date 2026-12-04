<script setup lang="ts">
import { KEY_HELP } from './shortcuts'

defineEmits<{ close: [] }>()
</script>

<template>
  <section class="sheet" role="dialog" aria-label="快捷鍵" @click.self="$emit('close')">
    <div class="sheet-body">
      <h2>快捷鍵</h2>
      <div v-for="g in KEY_HELP" :key="g.group" class="group">
        <h3>{{ g.group }}</h3>
        <dl>
          <template v-for="[keys, what] in g.rows" :key="keys">
            <dt><kbd>{{ keys }}</kbd></dt>
            <dd>{{ what }}</dd>
          </template>
        </dl>
      </div>
      <button type="button" class="close" @click="$emit('close')">關閉</button>
    </div>
  </section>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(20, 40, 60, 0.45);
  z-index: 30;
}
.sheet-body {
  width: min(480px, 92vw);
  max-height: 86vh;
  overflow: auto;
  padding: 18px 22px 20px;
  border-radius: 16px;
  background: #f7fbfe;
  color: var(--ink);
}
h2 {
  margin: 0 0 8px;
}
h3 {
  margin: 14px 0 6px;
  font-size: 0.95rem;
  color: var(--ink);
  opacity: 0.7;
}
dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 6px 14px;
  margin: 0;
  align-items: center;
}
dd {
  margin: 0;
}
kbd {
  display: inline-block;
  padding: 1px 8px;
  border: 1px solid var(--ink);
  border-radius: 6px;
  background: #fff;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
}
.close {
  margin-top: 16px;
  padding: 8px 20px;
  border-radius: 999px;
  border: 1px solid var(--ink);
  background: #fff;
  font: inherit;
}
</style>
