import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/Fish/',
  plugins: [vue()],
  test: { environment: 'node' },
})
