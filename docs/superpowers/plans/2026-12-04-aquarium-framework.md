# 水族館遊戲框架 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立水族館遊戲的長期骨架（專案、分層、100 種魚資料、模擬與離線結算、存檔、場景切換、風格設定），並跑出一個顯示程式繪製占位魚的 2D 魚缸，證明各層接得起來。

**Architecture:** 純 TypeScript 的模擬層（不碰 DOM）加資料層、存檔層，與 Vue 3 介面、Canvas 場景層分離。場景由 SceneManager 管理，保證同時只有一個場景在運行。3D 館、雲端存檔、配種等只留型別與插槽，不實作。

**Tech Stack:** Vue 3、Vite、TypeScript、Vitest、tsx（僅建置腳本）、GitHub Actions + Pages。Node 22。

**Spec:** `docs/superpowers/specs/2026-12-04-aquarium-game-design.md`（第 5、6 節）

## Global Constraints

- Vue 3 + Vite + TypeScript；測試用 Vitest；Vite `base` 必須是 `/Fish/`（GitHub Pages 子路徑）。
- 不引入 three.js、Supabase、Firebase 或任何 UI 框架套件；本計畫不實作 3D、雙人連線、配種、飼料、自動化道具、訂單、人物紙娃娃。
- `src/sim/**` 與 `src/storage/**`、`src/data/**` 不得 import `vue`、`document`、`window`（可注入的介面除外）。
- 魚圖（100 張，512×512 透明 WebP，已由使用者做好並放在 `origin/main` 的 `art/fish/`）放進 `public/assets/fish/`，檔名取自 `species_manifest_100.json` 的 `file` 欄（去掉 `art/fish/` 前綴）；個別圖載入失敗時退回程式繪製的占位魚。魚種資料的唯一來源是這份清單，不再使用 `docs/fish-art/prompts.csv`。
- 存檔必帶版本號 `version`，可匯出為代碼字串；離線不得讓魚死亡。
- 2D 與 3D 場景互斥運行：切換時先 `stop()` 與 `unmount()` 舊場景，再 `mount()` 與 `start()` 新場景。
- 介面文字一律繁體中文。
- 數值（我的決定，spec 留給實作者）：蛋 5 分鐘、幼魚 15 分鐘、少年 30 分鐘後成魚；飽食度 20 小時由 100 掉到 0；生病寬限 24 小時；自動存檔每 30 秒。

## Review Focus

1. 存檔內容損毀（非 JSON、缺欄位）→ 遊戲以新存檔啟動不當機，且壞資料備份到 `fish-save-v1.corrupt-backup`，不被靜默刪除。
2. 裝置時鐘倒退（`savedAt` 大於現在）→ 經過時間視為 0，魚不倒退、不報錯。
3. 離開數月後回來 → 魚仍活著、已成魚、飽食度 0，且生病寬限重設為完整 24 小時。
4. 匯入亂碼或來自較新版本的存檔代碼 → 以明確錯誤拒絕，目前存檔不被覆蓋；`localStorage` 中的存檔若來自較新版本，`load()` 拋出 `newer-version`，不覆蓋。
5. `localStorage` 不可用或寫滿（隱私模式、配額）→ `save()` 以 `SaveError('storage-unavailable')` 拒絕，`load()` 回傳 null，遊戲仍可繼續玩。

---

## File Structure

```
package.json  tsconfig.json  vite.config.ts  index.html  .gitignore  README.md
.github/workflows/deploy.yml
public/assets/fish/.gitkeep
scripts/species-from-manifest.ts 清單 JSON → Species[]（可被測試 import）
scripts/build-species.ts         CLI：讀清單，寫 src/data/species.json
docs/fish-art/                   species_manifest_100.json、prompts_v2.csv/.md、previews/（自 main 帶入）
public/assets/fish/              100 張魚圖（自 main 的 art/fish 移入）
src/data/types.ts  species.json  species.ts
src/sim/config.ts  time.ts  fish.ts  offline.ts
src/storage/types.ts  migrate.ts  saveCode.ts  localStore.ts
src/game/newSave.ts  game.ts  autosave.ts
src/theme/themeConfig.ts
src/scenes/types.ts  sceneManager.ts
src/scenes/tank2d/motion.ts  placeholderFish.ts  Tank2DScene.ts
src/scenes/aquarium3d/Aquarium3DScene.ts   （占位，不含 three.js）
src/main.ts  src/App.vue
tests/**  與 src 對應
```

---

### Task 1: 專案骨架與部署流程

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `src/main.ts`, `src/App.vue`（先放最小內容）, `public/assets/fish/.gitkeep`, `.github/workflows/deploy.yml`
- Test: `tests/env.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`、`build`（`vue-tsc --noEmit && vite build`）、`preview`、`test`（`vitest run`）、`build:species`（`tsx scripts/build-species.ts`）；Vite `base: '/Fish/'`；Vitest `environment: 'node'`。

- [ ] **Step 1: 寫失敗測試** `tests/env.test.ts`：`expect(import.meta.env.BASE_URL).toBe('/Fish/')`。
- [ ] **Step 2: 建立專案檔並安裝依賴** — `npm install vue && npm install -D vite @vitejs/plugin-vue typescript vue-tsc vitest tsx`。`tsconfig.json` 開啟 `strict`、`resolveJsonModule`，include `src`、`scripts`、`tests`。`.gitignore` 含 `node_modules`、`dist`。`App.vue` 先只顯示標題。
- [ ] **Step 3: 寫部署流程** `.github/workflows/deploy.yml`：push 到 `main` 時執行 checkout、setup-node 22、`npm ci`、`npm test`、`npm run build`，再用 `actions/upload-pages-artifact` 與 `actions/deploy-pages` 發布 `dist`。
- [ ] **Step 4: 驗證** — Run: `npm test && npm run build`；Expected: 測試 PASS、`dist/index.html` 存在且內含 `/Fish/assets/`。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "chore: scaffold Vite Vue TS project with Pages deploy"`

---

### Task 2: 魚種資料與魚圖（100 種）

**Files:**
- Create: `scripts/species-from-manifest.ts`, `scripts/build-species.ts`, `src/data/types.ts`, `src/data/species.json`（產出）, `src/data/species.ts`
- Bring in from `origin/main`: `art/fish/*.webp` → `public/assets/fish/`；`species_manifest_100.json`、`prompts_v2.csv`、`prompts_v2.md` → `docs/fish-art/`；`previews/` → `docs/fish-art/previews/`；刪除舊的 `docs/fish-art/prompts.csv` 與 `prompts.md`
- Test: `tests/data/species.test.ts`

**Interfaces:**
- Produces（`src/data/types.ts`）：
  `type Zone = 'freshwater' | 'coral' | 'deepsea'`；
  `type SpeciesKind = 'original' | 'bred' | 'couple'`；
  `type AnimType = 'swim' | 'bottom' | 'upright' | 'jelly' | 'glass_stick'`；
  `interface Species { id: number; zone: Zone; kind: SpeciesKind; zh: string; en: string; file: string; anim: AnimType }`
- Produces（`scripts/species-from-manifest.ts`）：`speciesFromManifest(json: unknown): Species[]`（讀 `items`；`file` 去掉 `art/fish/` 前綴；中文 zone 對應：`淡水雨林草缸`→freshwater、`熱帶珊瑚海水缸`→coral、`夢幻深海冷水缸`→deepsea；中文 kind 對應：`原種`→original、`秘方／育種品系` 與 `稀有發光品系`→bred、`雙人聯姻限定`→couple；`anim_type` 直接對應 `anim`；遇到未知值拋錯）
- Produces（`src/data/species.ts`）：`SPECIES: readonly Species[]`；`getSpecies(id: number): Species`（未知 id 拋 `Error('Unknown species id: <id>')`）；`speciesByZone(zone: Zone): Species[]`；`validateSpecies(list: unknown): Species[]`（欄位型別錯、id 重複、`file` 不以 `.webp` 結尾則拋錯）；`spriteUrl(s: Species): string`（`${import.meta.env.BASE_URL}assets/fish/${s.file}`）

- [ ] **Step 1: 帶入資產** — Run: `git fetch origin main && git checkout origin/main -- art species_manifest_100.json prompts_v2.csv prompts_v2.md previews`，再 `mkdir -p public/assets/fish docs/fish-art && git mv art/fish/*.webp public/assets/fish/`，把清單、v2 提示詞與 previews 移到 `docs/fish-art/`，`git rm docs/fish-art/prompts.csv docs/fish-art/prompts.md`，移除空的 `art/`；刪除 `public/assets/fish/.gitkeep`。Expected: `ls public/assets/fish | wc -l` 為 100。
- [ ] **Step 2: 寫失敗測試** `tests/data/species.test.ts`，斷言：
  - `speciesFromManifest(讀取 docs/fish-art/species_manifest_100.json)` 長度 100，id 為 1 到 100 且唯一。
  - 各 zone 數量：freshwater 35、coral 35、deepsea 30；各 kind 數量：original 56、bred 24、couple 20；各 anim 數量：swim 64、bottom 16、upright 10、jelly 8、glass_stick 2。
  - id 1 為 `{zh:'孔雀魚', zone:'freshwater', kind:'original', anim:'swim', file:'001_guppy.webp'}`；id 8 anim 為 `bottom`；id 41、74 為 `upright`；id 54、70 為 `glass_stick`；id 71 為 `jelly`；id 76 為 `swim`。
  - 以新清單為準的更名：id 12 的 `zh` 為 `黑球魚`；id 19 的 `file` 為 `019_boesemani_rainbowfish.webp`；id 72 的 `zh` 為 `太平洋海刺水母`、`file` 為 `072_pacific_sea_nettle.webp`。
  - `speciesFromManifest(...)` 的結果與已提交的 `src/data/species.json` 深度相等（資料未過期）。
  - **每個 `Species.file` 都真的存在於 `public/assets/fish/`**（用 `fs.existsSync`），且該資料夾內沒有清單以外的多餘 `.webp`。
  - 魚圖尺寸皆為 512×512：讀每個 WebP 檔頭取寬高（支援 `VP8 `、`VP8L`、`VP8X` 三種），全部相等於 512。
  - `getSpecies(999)` 拋錯；`validateSpecies` 對重複 id 拋錯；`speciesFromManifest` 遇到未知 `anim_type` 拋錯。
- [ ] **Step 3: Run** `npx vitest run tests/data` — Expected: FAIL（模組不存在）。
- [ ] **Step 4: 實作** `speciesFromManifest`、`build-species.ts`（寫出縮排 2 格的 JSON）、`species.ts`。
- [ ] **Step 5: 產生資料** — Run: `npm run build:species`；再 Run: `npx vitest run tests/data`；Expected: PASS。
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat(data): species table and 100 fish sprites from manifest"`

---

### Task 3: 模擬層（成長、飢餓、離線結算）

**Files:**
- Create: `src/sim/config.ts`, `src/sim/time.ts`, `src/sim/fish.ts`, `src/sim/offline.ts`
- Test: `tests/sim/time.test.ts`, `tests/sim/fish.test.ts`, `tests/sim/offline.test.ts`

**Interfaces:**
- Produces（`config.ts`）：`SIM_CONFIG = { stageMs: { egg: 300_000, fry: 900_000, juvenile: 1_800_000 }, satietyDecayPerMs: 100 / (20 * 3_600_000), sickGraceMs: 86_400_000 }`
- Produces（`time.ts`）：`calendarDay(openedAt: number, now: number): number`（從 1 起算，`now < openedAt` 視為第 1 天）；`dayPhase(now: number): 'day' | 'dusk' | 'night'`（本地時間 6–16 點 day、17–19 點 dusk，其餘 night）
- Produces（`fish.ts`）：`type Stage = 'egg' | 'fry' | 'juvenile' | 'adult'`；
  `interface FishState { id: string; speciesId: number; stage: Stage; stageElapsedMs: number; ageMs: number; satiety: number; intimacy: number; sickUntil: number | null }`；
  `createFish(id: string, speciesId: number, stage?: Stage): FishState`（預設 egg，satiety 100，intimacy 0，sickUntil null）；
  `tickFish(fish: FishState, elapsedMs: number, now: number): FishState`（純函式，不修改輸入）；
  `feed(fish: FishState, amount?: number): FishState`（預設 40，飽食度上限 100，清除 `sickUntil`）；
  `stageProgress(fish: FishState): number`（0 到 1，成魚為 1）
- Produces（`offline.ts`）：`settleOffline(fish: FishState[], savedAt: number, now: number): FishState[]`

- [ ] **Step 1: 寫失敗測試**，斷言：
  - `calendarDay(t0, t0)` 為 1；`calendarDay(t0, t0 + 86_400_000)` 為 2；`now < openedAt` 為 1。`dayPhase` 以 `new Date(2026, 0, 1, h).getTime()` 驗 h=12 為 day、h=18 為 dusk、h=23 為 night。
  - 新蛋經過 5 分鐘變 `fry`，`stageElapsedMs` 為 0；經過 50 分鐘直接成 `adult`（跨多階段結轉），`stageElapsedMs` 為 0；`ageMs` 累加。
  - 魚（非蛋）10 小時後 satiety 約 50（`toBeCloseTo`）；20 小時後為 0 且 `sickUntil === now + 86_400_000`；蛋的 satiety 永遠 100。
  - `feed` 使 satiety 不超過 100 並清除 `sickUntil`；`tickFish` 不修改輸入物件；負的 `elapsedMs` 視為 0。
  - `stageProgress`：fry 剛開始為 0，過半為 0.5；adult 為 1。
  - **Review Focus 3**：`settleOffline` 對一條蛋，`savedAt` 為 90 天前，結果 stage 為 `adult`、satiety 為 0、`sickUntil === now + 86_400_000`，且魚仍在陣列中（不被移除）。
  - **Review Focus 2**：`savedAt > now` 時，輸出與輸入內容相等（深度相等）。
- [ ] **Step 2: Run** `npx vitest run tests/sim` — Expected: FAIL。
- [ ] **Step 3: 實作** 上述函式；`tickFish` 以迴圈結轉階段剩餘時間；`settleOffline` 先 `tickFish` 後，對 satiety 為 0 的魚把 `sickUntil` 設為 `Math.max(現值 ?? 0, now + sickGraceMs)`。
- [ ] **Step 4: Run** `npx vitest run tests/sim` — Expected: PASS。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(sim): growth, hunger and offline settlement"`

---

### Task 4: 存檔層

**Files:**
- Create: `src/storage/types.ts`, `src/storage/migrate.ts`, `src/storage/saveCode.ts`, `src/storage/localStore.ts`
- Test: `tests/storage/migrate.test.ts`, `tests/storage/saveCode.test.ts`, `tests/storage/localStore.test.ts`

**Interfaces:**
- Consumes: `FishState` from `src/sim/fish.ts`
- Produces（`types.ts`）：`SAVE_VERSION = 1`；
  `interface SaveData { version: number; savedAt: number; openedAt: number; player: { name: string; coins: number; hearts: number }; fish: FishState[] }`；
  `class SaveError extends Error { constructor(message: string, readonly code: 'corrupt' | 'newer-version' | 'storage-unavailable' | 'invalid-code') }`；
  `interface SaveStore { load(): Promise<SaveData | null>; save(data: SaveData): Promise<void>; clear(): Promise<void> }`；
  `interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }`
- Produces（`migrate.ts`）：`parseSave(raw: unknown): SaveData`（`version > SAVE_VERSION` 拋 `newer-version`；形狀不符拋 `corrupt`）
- Produces（`saveCode.ts`）：`encodeSaveCode(data: SaveData): string`（格式 `FISH1.` + UTF-8 JSON 的 base64url）；`decodeSaveCode(code: string): SaveData`（前綴不符或內容壞掉拋 `invalid-code`，版本過新拋 `newer-version`）
- Produces（`localStore.ts`）：`class LocalSaveStore implements SaveStore { constructor(storage: StorageLike | null, key?: string) }`，預設 key `fish-save-v1`；`defaultStorage(): StorageLike | null`（存取 `localStorage` 失敗回傳 null）

- [ ] **Step 1: 寫失敗測試**，斷言：
  - `parseSave` 接受合法物件；缺 `fish` 欄位拋 `corrupt`；`version: 2` 拋 `newer-version`。
  - `decodeSaveCode(encodeSaveCode(x))` 與 x 深度相等（含中文館名）；`'hello'` 與 `'FISH1.@@@'` 拋 `invalid-code`；把 version 改成 2 再編碼後解碼拋 `newer-version`。
  - `LocalSaveStore`（以 `Map` 實作的 fake `StorageLike`）：`save` 後 `load` 往返相等；空儲存 `load()` 為 null；`clear` 後 `load()` 為 null。
  - **Review Focus 1**：預先塞入 `'{not json'`，`load()` 回傳 null、不拋錯，且 `fish-save-v1.corrupt-backup` 內容為原字串；塞入缺欄位的 JSON 也是同樣行為。
  - **Review Focus 4**：塞入 `version: 2` 的合法 JSON，`load()` 拒絕並拋 `newer-version`，原值不被改動、不產生備份。
  - **Review Focus 5**：fake storage 的 `setItem` 會拋錯 → `save()` 拒絕為 `SaveError` 且 code 為 `storage-unavailable`；`new LocalSaveStore(null)` 的 `load()` 為 null、`save()` 拒絕為 `storage-unavailable`。
- [ ] **Step 2: Run** `npx vitest run tests/storage` — Expected: FAIL。
- [ ] **Step 3: 實作** 以上檔案；base64url 用 `TextEncoder` 與 `btoa`（不依賴 Node 專用 API，瀏覽器可用）。
- [ ] **Step 4: Run** `npx vitest run tests/storage` — Expected: PASS。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(storage): versioned save store with export code"`

---

### Task 5: 遊戲狀態與自動存檔

**Files:**
- Create: `src/game/newSave.ts`, `src/game/game.ts`, `src/game/autosave.ts`
- Test: `tests/game/newSave.test.ts`, `tests/game/game.test.ts`, `tests/game/autosave.test.ts`

**Interfaces:**
- Consumes: `SaveData`, `SaveStore`, `SaveError` from `src/storage/types.ts`；`settleOffline`, `tickFish` from `src/sim`
- Produces（`newSave.ts`）：`createNewSave(now: number, playerName?: string): SaveData`（館名預設 `'我的水族館'`，金幣 100，愛心 0，起始 3 條成魚，speciesId 為 1、2、3，id 為 `'f1'`、`'f2'`、`'f3'`；這 3 條是框架示範用占位）；
  `loadOrCreate(store: SaveStore, now: number): Promise<SaveData>`（有存檔就對魚做 `settleOffline(fish, savedAt, now)`；沒有就建新存檔；`newer-version` 錯誤直接往外拋）
- Produces（`game.ts`）：`class Game { constructor(save: SaveData, now: number); get save(): SaveData; tick(now: number): void; snapshot(now: number): SaveData }`；`tick` 以距上次 tick 的經過時間對每條魚呼叫 `tickFish`（負值視為 0）；`snapshot` 回傳 `savedAt` 為 `now` 的複本
- Produces（`autosave.ts`）：`startAutosave(opts: { store: SaveStore; getSave: (now: number) => SaveData; intervalMs?: number; now?: () => number; target?: Pick<Document, 'addEventListener' | 'removeEventListener'> & { visibilityState: string }; onError?: (e: unknown) => void }): () => void`；預設間隔 30000；每個間隔存一次，`visibilitychange` 且 `visibilityState === 'hidden'` 時也存一次；存檔失敗呼叫 `onError` 而不拋出；回傳的函式會停止計時並移除監聽

- [ ] **Step 1: 寫失敗測試**，斷言：
  - `createNewSave` 的欄位與預設值如上；`openedAt` 等於 `now`。
  - `loadOrCreate`：空 store 回新存檔；已有存檔且 `savedAt` 為 10 小時前、魚為 20 小時未餵 → 載入後魚已被結算（`sickUntil` 不為 null）；store 拋 `newer-version` 時 `loadOrCreate` 同樣拋出。
  - `Game.tick`：蛋經 5 分鐘 tick 變 fry；`tick` 傳入比上次更早的時間，魚不變；`snapshot(now).savedAt === now`。
  - `startAutosave`（`vi.useFakeTimers()` 與記錄呼叫的 fake store）：30 秒後存 1 次、60 秒後共 2 次；觸發 hidden 的 `visibilitychange` 立刻存 1 次；`visible` 不存；呼叫 stop 後再推進時間不再存；`store.save` 拒絕時 `onError` 被呼叫一次且不拋出。
- [ ] **Step 2: Run** `npx vitest run tests/game` — Expected: FAIL。
- [ ] **Step 3: 實作**。
- [ ] **Step 4: Run** `npx vitest run tests/game` — Expected: PASS。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(game): game state, offline load and autosave"`

---

### Task 6: 風格設定檔

**Files:**
- Create: `src/theme/themeConfig.ts`
- Test: `tests/theme/themeConfig.test.ts`

**Interfaces:**
- Produces：`interface ThemeConfig { id: string; name: string; palette: { water: string; waterDeep: string; accent: string; ink: string; paper: string }; ambientKelvin: number }`；`THEMES: readonly ThemeConfig[]`（框架只放 `ocean-blue`，名稱「清新海洋藍白」）；`getTheme(id: string): ThemeConfig`（未知 id 拋 `Error('Unknown theme: <id>')`）；`themeToCssVars(theme: ThemeConfig): Record<string, string>`（鍵為 `--water`、`--water-deep`、`--accent`、`--ink`、`--paper`）

- [ ] **Step 1: 寫失敗測試**：`getTheme('ocean-blue').name === '清新海洋藍白'`；`getTheme('nope')` 拋錯；`themeToCssVars` 回傳恰好 5 個鍵且值等於 palette。
- [ ] **Step 2: Run** `npx vitest run tests/theme` — Expected: FAIL。
- [ ] **Step 3: 實作**（色票自訂柔和海洋藍白）。
- [ ] **Step 4: Run** `npx vitest run tests/theme` — Expected: PASS。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(theme): theme config skeleton"`

---

### Task 7: 場景層與 2D 魚缸

**Files:**
- Create: `src/scenes/types.ts`, `src/scenes/sceneManager.ts`, `src/scenes/tank2d/motion.ts`, `src/scenes/tank2d/placeholderFish.ts`, `src/scenes/tank2d/Tank2DScene.ts`, `src/scenes/aquarium3d/Aquarium3DScene.ts`
- Test: `tests/scenes/sceneManager.test.ts`, `tests/scenes/motion.test.ts`, `tests/scenes/placeholderFish.test.ts`

**Interfaces:**
- Consumes: `Game` from `src/game/game.ts`；`Species`, `getSpecies`, `spriteUrl` from `src/data`
- Produces（`types.ts`）：`type SceneId = 'tank2d' | 'aquarium3d'`；`interface Scene { readonly id: SceneId; mount(container: HTMLElement): void; start(): void; stop(): void; unmount(): void }`
- Produces（`sceneManager.ts`）：`class SceneManager { constructor(container: HTMLElement, factories: Record<SceneId, () => Scene>); switchTo(id: SceneId): void; active(): SceneId | null; dispose(): void }`；切換同一場景為 no-op；`dispose` 會 `stop` 並 `unmount` 目前場景
- Produces（`motion.ts`）：`interface Swimmer { x: number; y: number; vx: number }`；`swimStep(s: Swimmer, dtMs: number, bounds: { w: number; h: number }): Swimmer`（以 `x += vx * dtMs / 1000` 移動；碰到 `x <= 0` 或 `x >= bounds.w` 時夾住並反轉 `vx`；`y` 夾在 0 到 `bounds.h`）
- Produces（`placeholderFish.ts`）：`placeholderHue(speciesId: number): number`（`(speciesId * 47) % 360`）；`drawPlaceholderFish(ctx: CanvasRenderingContext2D, species: Species, x: number, y: number, scale: number, facing: 1 | -1): void`（橢圓身體加三角尾，色相取自 `placeholderHue`；只在魚圖載入失敗時使用，不依 `anim` 區分）
- Produces（`Tank2DScene.ts`）：`class Tank2DScene implements Scene { constructor(game: Game) }`；`id` 為 `'tank2d'`

- [ ] **Step 1: 寫失敗測試**，斷言：
  - `SceneManager`（用記錄事件的 fake scene）：`switchTo('tank2d')` 後事件為 `['tank2d:mount','tank2d:start']`；再 `switchTo('aquarium3d')` 後依序追加 `'tank2d:stop','tank2d:unmount','aquarium3d:mount','aquarium3d:start'`；`active()` 隨之變化；同一場景再次切換無新事件；`dispose()` 後 `active()` 為 null 且事件含 stop 與 unmount。
  - `swimStep`：在右邊界向右移動後 `vx` 反向且 `x === bounds.w`；在左邊界同理；`y` 超出會被夾住；正常移動 `x` 增加量為 `vx * dt / 1000`。
  - `placeholderHue(1) === 47`、`placeholderHue(100)` 在 `[0, 360)`，且同一 id 結果相同、不同 id（1 與 2）結果不同。
- [ ] **Step 2: Run** `npx vitest run tests/scenes` — Expected: FAIL。
- [ ] **Step 3: 實作** `SceneManager`、`motion`、`placeholderFish`。`Tank2DScene`：`mount` 建立填滿容器的 canvas 並監聽尺寸；`start` 用 `requestAnimationFrame` 迴圈，對 `game.save.fish` 每條魚維護 `Swimmer`（初始位置與速度由魚 id 雜湊決定），每幀 `swimStep` 並以 `drawPlaceholderFish` 繪製（幼魚縮放依 `stageProgress`，蛋畫成小圓點）；`stop` 取消動畫迴圈；`unmount` 移除 canvas 與監聽。每條魚以 `spriteUrl` 載入 512×512 透明 WebP 並繪製（圖朝右，向左游時水平翻轉；同一物種的圖共用一次載入）；載入失敗就改畫占位魚，失敗結果要記住，不重複請求。框架階段所有 `anim` 先用同一種水平游動，不實作爬行、直立、水母的專屬動作。`Aquarium3DScene` 的 `mount` 只放一段文字「3D 水族館（第二階段實作）」。
- [ ] **Step 4: Run** `npx vitest run tests/scenes` — Expected: PASS。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(scenes): scene manager and placeholder 2D tank"`

---

### Task 8: 介面外殼、串接與驗證

**Files:**
- Create/Modify: `src/main.ts`, `src/App.vue`, `README.md`

**Interfaces:**
- Consumes: `loadOrCreate`, `Game`, `startAutosave`, `LocalSaveStore`, `defaultStorage`, `SaveError`, `SceneManager`, `Tank2DScene`, `Aquarium3DScene`, `getTheme`, `themeToCssVars`
- Produces: 可執行的應用程式；`README.md` 說明啟動、測試、新增魚圖與重建資料的步驟。

- [ ] **Step 1: 實作 `main.ts`**：建 `LocalSaveStore(defaultStorage())`，`loadOrCreate`；成功則建立 `Game`、套用 `ocean-blue` 風格的 CSS 變數、啟動自動存檔（`getSave: now => game.snapshot(now)`），掛載 `App`；若拋 `SaveError` 且 code 為 `newer-version`，在頁面顯示「這份存檔來自較新的版本，無法開啟，請更新遊戲」而不覆蓋存檔。
- [ ] **Step 2: 實作 `App.vue`**：頂部列顯示館名與金幣；兩個分頁按鈕（「2D 魚缸」「3D 水族館」）呼叫 `SceneManager.switchTo`；場景容器填滿其餘空間，直式與橫式皆可用；`onMounted` 切到 `tank2d` 並每秒呼叫 `game.tick(Date.now())`；`onBeforeUnmount` 清除計時並 `dispose`。
- [ ] **Step 3: 寫 `README.md`**（繁體中文）：指令 `npm run dev`、`npm test`、`npm run build`；魚圖放 `public/assets/fish/` 並沿用 CSV 檔名；更新 CSV 後執行 `npm run build:species`；Pages 需在倉庫設定開啟。
- [ ] **Step 4: 全部驗證** — Run: `npm test && npm run build`；Expected: 全部 PASS、build 成功。
- [ ] **Step 5: 瀏覽器驗證** — Run: `npm run build && npx vite preview --port 4173 &`，再用預裝的 Playwright（`require('playwright')`，`chromium.launch()`）開啟 `http://localhost:4173/Fish/`，視窗 390×844 與 1280×720 各截一張圖到 scratchpad；Expected：頁面無 console error、有 canvas、畫面有 3 條會移動的魚且使用真正的魚圖而不是占位橢圓（可在頁面內確認孔雀魚圖片 `naturalWidth` 為 512，隔 1 秒兩張截圖的魚位置不同）；點「3D 水族館」後 canvas 消失並出現占位文字，再點回「2D 魚缸」魚缸恢復。
- [ ] **Step 6: Commit 並推送** — `git add -A && git commit -m "feat(app): UI shell wiring scenes, game and autosave" && git push -u origin claude/magical-lovelace-l0m47o`

---

## Self-Review

- **Spec 第 6 節涵蓋**：專案結構與部署＝Task 1；分層＝Task 2–7；時鐘與離線＝Task 3；風格設定＝Task 6；species.json＝Task 2；最小可跑畫面＝Task 7、8；測試＝各 Task。
- **簽名一致**：`FishState` 欄位在 Task 3 定義，Task 4、5、7 沿用；`SaveData`、`SaveStore`、`SaveError` 於 Task 4 定義，Task 5、8 沿用；`Game` 於 Task 5 定義，Task 7 的 `Tank2DScene` 沿用。
- **比例**：計畫以簽名、測試斷言與數值為主，未抄寫函式本體。
