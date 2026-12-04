# 生病機制與創角 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 魚餓到 0 會生病（不產幣、游慢一半、不會死），預警與提示；用「急救藥水」治療；第一次進遊戲先創角（取名字、選 8 位館長頭像之一）。

**Architecture:** 生病規則放純邏輯（`src/sim`、`src/game`）並用 Vitest 測；`sickUntil` 欄位沿用，語意改為「非 null 即生病，值是它在被餵飽後自己痊癒的時間」。創角資料存在 `player.avatar`（`null` 表示還沒創角）。畫面只呈現與轉呼叫。

**Tech Stack:** Vue 3、Vite、TypeScript、Vitest（node 環境）、Canvas 2D。

**Spec:** `docs/superpowers/specs/2026-12-04-aquarium-game-design.md`（§2 反目標：不懲罰、離線不失去魚）；設計取捨由使用者在對話中確認：「A. 不會死」、藥水 20 幣、被餵飽後 12 小時自癒。

## Global Constraints

- 魚永不死亡；離線多久都不會失去魚（§2）。生病只影響產幣與動作速度。
- 存檔版本維持 `SAVE_VERSION = 1`；新欄位缺少就補預設值。舊存檔的 `sickUntil` 數字照新語意解讀（非 null 即生病）。
- 數值：預警 = 飽足 < 25；生病 = 飽足歸零；自癒 = 餵飽後 12 小時（`SIM_CONFIG.sickRecoverMs`）；生病時產幣 0、游速 ×0.5；急救藥水 20 幣，用藥後飽足至少回到 30；新存檔給 5 份普通飼料與 1 瓶藥水；名字 1–10 個字。
- UI 文字全部繁體中文。

## Review Focus

- 舊存檔（`sickUntil` 有值、沒有 `avatar`）載入後：魚照新語意算生病，且跳出創角畫面而不是損毀。
- 對健康的魚用藥水、沒有藥水、對餓著的生病魚用藥水：前兩者拒絕且不扣東西；餓著的魚用藥後不會下一秒又被判生病（飽足至少 30）。
- 餵飽一條生病的魚後立刻離線很久：不會因為「單步結算」永遠不好或瞬間好。
- 名字全空白、超過 10 字、含 emoji（算字元數不是位元組）、未知頭像編號：拒絕，存檔不變。
- 生病的魚還能收已累積的金幣；全部魚都生病且 0 幣、0 藥水時，仍能靠自癒走出來（不卡死）。

---

### Task 1: 生病規則與藥水（純邏輯）

**Files:**
- Modify: `src/sim/config.ts`（`sickGraceMs` 改名 `sickRecoverMs: 43_200_000`、加 `warnSatiety: 25`、`healSatietyFloor: 30`）、`src/sim/fish.ts`、`src/sim/offline.ts`、`src/data/economy.ts`、`src/data/items.ts`、`src/game/economy.ts`、`src/game/shopActions.ts`、`src/game/newSave.ts`
- Test: `tests/sim/fish.test.ts`、`tests/sim/offline.test.ts`、`tests/data/economy.test.ts`、`tests/data/items.test.ts`、`tests/game/economy.test.ts`、`tests/game/shopActions.test.ts`、`tests/game/newSave.test.ts`、`tests/game/game.test.ts`

**Interfaces:**
- Produces: `fishStatus(fish: FishState): 'ok' | 'warning' | 'sick'`（`sickUntil !== null` → sick；否則飽足 < 25 → warning）；`tickFish` 新規則：期末飽足為 0 時 `sickUntil = now + sickRecoverMs`；期末飽足 > 0 且 `sickUntil !== null` 且 `now >= sickUntil` 時 `sickUntil = null`；`feed` 不再清除 `sickUntil`。`coinRateFor` 對生病的魚回 0。`MedicineItem = { id: string; zh: string; icon: string; price: number; cures: true }`、`MEDICINES`（`potion` 急救藥水、`icon_tool_potion.webp`、20 幣）、`isMedicine(item)`；`getItem` 也找得到藥水。`healFish(save, fishId): SaveData`（需庫存 `potion` ≥ 1，否則 `no-stock`；魚不存在 `not-found`；魚沒生病 → 新錯誤碼 `not-sick`；成功：庫存 −1、`sickUntil = null`、飽足 `max(satiety, 30)`）。`EconomyErrorCode` 加 `'not-sick'`，`describeEconomyError` 對應「這條魚沒有生病」。`createNewSave` 的 `inventory` 為 `{ food_basic: 5, potion: 1 }`。

- [ ] **Step 1: 寫失敗測試** — fish：飽足到 0 的成魚 `sickUntil === now + 12h` 且每次 tick 都被推到新的 `now + 12h`；餵飽的生病魚（飽足 >0，`sickUntil = now − 1`）tick 後 `sickUntil` 為 null、`sickUntil` 還沒到時維持生病；`feed` 後仍生病；`fishStatus` 三態與邊界（24.9 → warning、25 → ok、sick 優先於 warning）。offline：離線後餓到 0 的魚 `sickUntil === now + 12h`（取代 24h 的舊期望）；餵飽離線 13 小時的生病魚痊癒、離線 10 小時仍生病。economy（data）：生病的魚 `coinRateFor` 為 0。items：藥水存在、價格 20、圖檔存在、`getItem('potion')` 為藥水且不是飼料或裝飾。economy（game）：`healFish` 成功、無庫存、魚健康、魚不存在、餓著的魚用藥後飽足 ≥ 30 且 tick 一秒後不再生病；`feedFish` 對生病的魚不清 `sickUntil`；`collectCoins` 對生病的魚仍可收池中金幣。shopActions：`not-sick` 的訊息。newSave：`inventory` 為 `{ food_basic: 5, potion: 1 }`。game：`loadOrCreate` 舊期望 24h 改 12h。
- [ ] **Step 2: 跑測試確認失敗** — `npx vitest run`，預期新增與修改的案例 FAIL。
- [ ] **Step 3: 實作** — 簽名如 Interfaces；`tickFish` 期末判斷如上；既有「`now + sickGraceMs`」處改用 `sickRecoverMs`。
- [ ] **Step 4: 跑全部測試與 `npm run build`** — 全 PASS、build 成功。
- [ ] **Step 5: Commit** — `feat(sim): hungry fish get sick, never die, and a potion cures them`

### Task 2: 生病的畫面、治療工具與藥水販售

**Files:**
- Modify: `src/scenes/tank2d/interact.ts`（`ToolState` 加 `{ tool: 'heal' }`）、`src/scenes/tank2d/Tank2DScene.ts`、`src/ui/ToolBar.vue`、`src/ui/ShopSheet.vue`、`src/App.vue`
- Test: `tests/scenes/interact.test.ts`（如有純函式）

**Interfaces:**
- Consumes: Task 1 的 `fishStatus`、`healFish`、`MEDICINES`。
- Produces: `careCount(fish: FishState[]): number`（`src/sim/fish.ts`，狀態不是 ok 的魚數量）；場景：用 `fishStatus` 決定頭上表情（sick → `emote_sick.webp`、warning → `emote_hungry.webp`）；生病的魚游速 ×0.5；`heal` 工具點魚 → `healFish`，成功浮現 `emote_sparkle.webp`，錯誤以 `hooks.say(describeEconomyError(e))` 顯示。工具列新增「治療」按鈕（`icon_tool_potion.webp`，顯示藥水數量）；商店「飼料」分頁改名「補給」，下面加藥水卡片（20 幣）；畫面頂部在 `careCount > 0` 時顯示「N 條魚需要照顧」提示。

- [ ] **Step 1: 寫失敗測試** — `careCount`：混合 ok、warning、sick 的魚回傳正確數量；空陣列為 0。
- [ ] **Step 2: 跑測試確認失敗** — `npx vitest run tests/sim`。
- [ ] **Step 3: 實作** — `careCount` 純函式；場景、工具列、商店、App 依 Interfaces 修改。
- [ ] **Step 4: 驗證** — 測試與 build；Playwright：存檔放一條餓到 0 的魚（`satiety: 0`、`sickUntil: 未來`）與一條飽足 10 的魚，確認頭上表情不同、頂部顯示「2 條魚需要照顧」；用治療工具點生病魚，藥水 1 → 0、魚恢復；再點一次顯示「庫存不足」；商店買藥水金幣減 20。
- [ ] **Step 5: Commit** — `feat(tank): sick fish look and swim sick, heal tool, potions in the shop`

### Task 3: 創角資料與規則（純邏輯）

**Files:**
- Create: `src/data/keepers.ts`、`src/game/character.ts`
- Modify: `src/storage/types.ts`（`player.avatar: string | null`）、`src/storage/migrate.ts`、`src/game/newSave.ts`、`tests/helpers.ts`
- Test: `tests/data/keepers.test.ts`、`tests/game/character.test.ts`、`tests/storage/migrate.test.ts`、`tests/game/newSave.test.ts`

**Interfaces:**
- Produces: `KEEPERS: readonly { id: string; file: string }[]`（`keeper_01`…`keeper_08`，`file` 為 `keeper_0N.webp`）；`MAX_NAME_LENGTH = 10`；`CharacterError extends Error { code: 'bad-name' | 'bad-avatar' }`；`createCharacter(save, name, avatarId): SaveData`（名字去頭尾空白後以「字元數」（`Array.from`）算 1–10，否則 `bad-name`；頭像不在 `KEEPERS` → `bad-avatar`；成功回傳新存檔，不修改輸入）；`describeCharacterError(e: unknown): string`（`bad-name`→「名字要 1 到 10 個字」、`bad-avatar`→「請選一位館長」、其他→「發生錯誤，請再試一次」）。`player.avatar` 舊存檔缺少時補 `null`；存在但不是字串或 null → corrupt；`createNewSave` 的 `avatar` 為 `null`。

- [ ] **Step 1: 寫失敗測試** — keepers：8 位、id 唯一、圖檔存在於 `public/assets/`。character：合法名字與頭像成功；名字 `'  小魚  '` 存成 `'小魚'`；`''`、全空白、11 字都 `bad-name`、10 字可；`'🐟🐟🐟🐟🐟🐟🐟🐟🐟🐟'`（10 個 emoji）可、11 個不可；未知頭像 `bad-avatar`；失敗時存檔物件不變；成功時不修改傳入物件。migrate：舊存檔缺 `avatar` → `null`；`avatar: 5` → corrupt。newSave：`avatar === null`。
- [ ] **Step 2: 跑測試確認失敗** — `npx vitest run`。
- [ ] **Step 3: 實作** — 簽名如 Interfaces；更新 `tests/helpers.ts` 的 `sampleSave` 帶 `avatar: 'keeper_01'`。
- [ ] **Step 4: 跑全部測試與 build** — 全 PASS。
- [ ] **Step 5: Commit** — `feat(character): keeper avatars and name rules with validation`

### Task 4: 創角畫面與頭像

**Files:**
- Create: `src/ui/CharacterSheet.vue`
- Modify: `src/App.vue`

**Interfaces:**
- Consumes: Task 3 的 `KEEPERS`、`createCharacter`、`describeCharacterError`、`MAX_NAME_LENGTH`。
- Produces: `CharacterSheet`（props：`game`、`required: boolean`；事件：`done`、`close`）。`required` 為 true 時沒有關閉按鈕（第一次進遊戲，`player.avatar === null`）；為 false 時有「取消」（從頭像開啟）。名字輸入預設為目前名字；選中的頭像有明顯外框；錯誤以 `role="alert"` 顯示；確定後呼叫 `game.apply(createCharacter)` 並發出 `done`。App 標題列左側顯示頭像縮圖（`player.avatar` 為 null 時顯示預設圖示）與名字，點它開啟 `CharacterSheet`（`required=false`）；載入時 `avatar === null` 自動開啟（`required=true`）。

- [ ] **Step 1: 實作畫面與接線**（純畫面，無新純函式）。
- [ ] **Step 2: 驗證** — build；Playwright：新存檔開頁面看到創角畫面且無法關閉；空名字按確定顯示錯誤；選第 3 位、輸入「小魚」確定後標題列顯示該頭像與名字，存檔 `player.avatar === 'keeper_03'`；舊存檔（無 `avatar`）載入也會跳出創角；點頭像可再開、可取消；直式與橫式截圖版面不溢出。
- [ ] **Step 3: Commit** — `feat(character): first-run character creation and avatar in the header`

### Task 5: 收尾與部署

**Files:**
- Modify: `README.md`、`docs/superpowers/specs/2026-12-04-aquarium-game-design.md`（Phase 1 的「尚未做」移除創角；Phase 3 標註生病與藥水已先做、壽命與紀念冊未做）

- [ ] **Step 1:** `npx vitest run` 全 PASS、`npm run build` 成功。
- [ ] **Step 2:** 更新 README「怎麼玩」加入生病與創角說明。
- [ ] **Step 3:** Commit、推到開發分支，合併到 `main` 推送觸發部署，用 `gh api` 確認部署 run 成功。

---

## Self-Review

- **需求涵蓋：** 生病（Task 1、2）、藥水治療（Task 1、2）、預警提示（Task 2）、創角取名與選頭像（Task 3、4）、舊存檔相容（Task 1、3）。3D 商店與 3D 人物不在本輪（等模型）。
- **型別一致：** `fishStatus`、`careCount`、`healFish`、`createCharacter`、`ToolState` 的 `heal` 在各 Task 名稱一致。
- **已知取捨：** 單步結算對「離線期間餵飽又餓」會略有近似（期末餓著就維持生病），偏保守且不會失去魚。
