import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FURNITURE } from '../src/data/furniture'
import { PLACEMENTS } from '../src/scenes/shop3d/hall'
import { glbJson, offPalette } from './style-audit-lib'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const dir = resolve(root, 'public/assets/models')
const placed = new Set(PLACEMENTS.map((p) => p.file))
const sold = new Set(FURNITURE.map((f) => f.file))

const rows: string[] = []
let total = 0
for (const file of readdirSync(dir).filter((f) => f.endsWith('.glb')).sort()) {
  total++
  const off = offPalette(glbJson(readFileSync(resolve(dir, file))))
  if (off.length === 0) continue
  const where = [placed.has(file) ? '展館擺設' : '', sold.has(file) ? '家具商店' : ''].filter(Boolean).join('、') || '（沒用到）'
  rows.push(`| \`${file}\` | ${off.map((n) => `\`${n}\``).join('、')} | ${where} |`)
}

const md = `# 風格離群清單（自動產生）

執行 \`npm run audit:style\` 重新產生。檢查 ${total} 個模型，**${rows.length} 個**用了不在共用色票（\`src/data/palette.ts\`）的材質名。
材質名不在色票不一定代表顏色不搭，但這些是最可能「像另一套」的模型；要重做時看 \`docs/art-prompts/style-guide.md\`。

| 模型 | 色票外的材質 | 用在哪 |
|---|---|---|
${rows.join('\n')}
`
writeFileSync(resolve(root, 'docs/art-prompts/style-audit.md'), md)
console.log(`${rows.length} of ${total} models use materials outside the palette`)
