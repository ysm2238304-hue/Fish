# 展館風格統一・視角・走路動作 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 讓 3D 展館看起來像同一座海生館（地板統一、商店融入展館），電腦預設視角看得清楚並跟著館長，所有人物走路時有「在走」的感覺。

**Architecture:** 風格靠「少數預設值＋一個程式組出來的商店房間」統一：咖啡園預設地磚改成磚面家族；商店房間不再用獨立的 `shop_room_diorama.glb`，改由 `shopRoom.ts` 用展館牆／磚的**同一份材質**組出同樣大小的房間。視角與走路都是純函式（`hall.ts` / `walk.ts`）加場景接線。另做一個掃描腳本找出材質不在共用色票的模型，列成清單。

**Tech Stack:** Vue 3 + Vite + TypeScript、three.js（懶載入）、Vitest、Playwright（截圖驗證）。

**Spec:** `docs/superpowers/specs/2026-12-04-hall-unify-design.md`（走路圖的出圖提示詞另在 `docs/art-prompts/walk-frames.md`，已交付，不屬於本計畫）。

## Global Constraints

- 介面與文字一律繁體中文。
- 3D 模型慣例：公尺、Y 向上、正面 +Z、原點在底部中心。相機固定從 `CAM_DIR=(0.55,0.8,1)` 看向西北：**南側與東側不能立高牆**，高牆只放北側與西側。
- 存檔格式不動（`SAVE_VERSION` 1、不加欄位）；玩家已用「換地磚」改過的格子（`save.ground`）不得被預設值影響。
- 路徑搜尋格線快取以障礙陣列的物件身分為鍵：障礙變動要建新陣列。
- 商店房間的**占地、門口、櫃台／道具位置、訪客停留點、熱點**都不變（`SHOP = { x: 11.6, z: -7.1 }`，房間 x 9.03–14.17、z −9.17 – −5.03，西牆高 2.88）。
- 不新增依賴；既有測試不得為了過關而刪除（改斷言要有理由，記在 ledger）。
- 每個 Task 結束跑 `npx vitest run` 與 `npx vue-tsc --noEmit`；全部結束再跑 `npm run build` 與 Playwright 截圖。

## Review Focus

1. 玩家已換過的地磚、已擺的家具（含咖啡園那三格上的）在預設地磚改變後仍保持原樣（Task 1 測）。
2. 商店換房間後，櫃台熱點的站位仍可從 START 走到、商店內道具全在房間內、西牆障礙仍擋住牆（Task 4 測）。
3. 鏡頭跟隨不能和玩家手動拖曳、佈置模式互相打架：拖曳後停止跟隨，佈置模式不跟隨（Task 5 測旗標邏輯）。
4. 走路動畫停下時要平順收回（不能停在歪斜的姿勢）；有走路圖的角色不能被搖擺蓋掉換幀效果（Task 6 測）。
5. 沒有走路圖／走路圖載入失敗時行為不變：仍用站姿加程式動畫（Task 6 測 `framed=false` 路徑）。

---

## 檔案結構

- 修改 `src/scenes/shop3d/plaza.ts`：`PLAZA_CELLS` 咖啡園三格預設地磚；新增 `STONE_GROUNDS`。
- 新增 `src/data/palette.ts`：共用色票材質名 `PALETTE`。
- 新增 `scripts/style-audit.ts`（含可測的 `offPalette(json)`）與產出 `docs/art-prompts/style-audit.md`；新增 `docs/art-prompts/style-guide.md`。
- 新增 `src/scenes/shop3d/shopRoom.ts`：商店房間的零件描述 `shopRoomParts()` 與建構函式 `buildShopRoom`。
- 修改 `src/scenes/shop3d/hall.ts`：移除 `shop_room` 擺設、匯出 `SHOP`；鏡頭常數與純函式；`Shop3DScene.ts` 接線。
- 修改 `src/scenes/shop3d/walk.ts`、`billboard.ts`、`Shop3DScene.ts`：走路姿勢。
- 測試：`tests/scenes/plaza.test.ts`、`tests/scenes/hall.test.ts`、`tests/scenes/shopRoom.test.ts`（新）、`tests/scripts/styleAudit.test.ts`（新）、`tests/scenes/camera.test.ts`（新）、`tests/scenes/walk.test.ts`。

---

### Task 1: 咖啡園地板改成磚面家族

**Files:**
- Modify: `src/scenes/shop3d/plaza.ts`（`PLAZA_CELLS` 的三格 `grass`；新增 `STONE_GROUNDS`）
- Test: `tests/scenes/plaza.test.ts`、`tests/game/furniture.test.ts`

**Interfaces:**
- Produces: `export const STONE_GROUNDS: readonly Ground[] = ['lobby', 'compass', 'wave', 'waterfront']`。`RETILE_GROUNDS` 不變（玩家仍可選草地與木地板）。

- [ ] **Step 1: 寫失敗測試**（`tests/scenes/plaza.test.ts`）
  - `it('lays every default plaza cell with a stone tile, no lawn or deck')`：`PLAZA_CELLS.every((c) => STONE_GROUNDS.includes(c.ground))`。
  - `it('still lets the player lay grass and wood')`：`RETILE_GROUNDS` 含 `'grass'` 與 `'wood'`（既有斷言已涵蓋，保持）。
  - 在 `tests/game/furniture.test.ts` 加 `it('keeps a re-tiled cell over the new default')`：`setGround(rich(), {x:12,z:6}, 'grass')` 後 `groundAt(...)` 為 `'grass'`；沒改的格子回傳該格預設（`'wave'`）。
- [ ] **Step 2: 跑測試確認失敗** — Run: `npx vitest run tests/scenes/plaza.test.ts tests/game/furniture.test.ts`；Expected: FAIL（`STONE_GROUNDS` 未定義、三格仍是 grass）。
- [ ] **Step 3: 實作** — 三格（x=12、z=6/12/18）改 `ground: 'wave'`，`rotY` 取 `Math.PI, 0, Math.PI`（與 x=6 欄鏡像，波浪線接續）；新增並匯出 `STONE_GROUNDS`。
- [ ] **Step 4: 跑測試與全套** — Run: `npx vitest run && npx vue-tsc --noEmit`；Expected: PASS（其他測試若斷言 `grass` 預設就更新並記 ruling）。
- [ ] **Step 5: 瀏覽器確認** — Playwright 以 `window.__hall.focus({x:12,z:12},16)` 截圖；波浪線在 x=6 與 x=12 交界接續、樹與花圃站在磚面上沒有穿幫。不接續就調整三格 `rotY`。
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat(plaza): café garden lies on stone tiles like the rest of the plaza"`

---

### Task 2: 共用色票、離群掃描與風格規則

**Files:**
- Create: `src/data/palette.ts`、`scripts/style-audit.ts`、`docs/art-prompts/style-guide.md`、`docs/art-prompts/style-audit.md`（腳本產出）
- Test: `tests/scripts/styleAudit.test.ts`

**Interfaces:**
- Produces:
  - `export const PALETTE: readonly string[]`：在 ≥5 個模型出現的材質名（`wood`, `wood_dark`, `wood_light`, `wall_white`, `light_aqua`, `navy`, `coral_pink`, `pale_pink`, `tile_beige`, `tile_beige_alt`, `rock_warm`, `butter_yellow`, `rock_gray`, `teal_trim`, `leaf_green`, `mid_blue`, `leaf_dark`, `peach`, `sand`, `mint`, `eye_black`, `fish_eye`）。
  - `scripts/style-audit.ts`：`export function offPalette(gltf: { materials?: { name?: string }[] }): string[]`（回傳不在 `PALETTE` 的材質名，去重、保序）；直接執行時掃 `public/assets/models/*.glb` 並寫 `docs/art-prompts/style-audit.md`（表：模型、離群材質、是否被 `PLACEMENTS`／`FURNITURE` 使用）。`package.json` 加 `"audit:style": "tsx scripts/style-audit.ts"`。

- [ ] **Step 1: 寫失敗測試**（`tests/scripts/styleAudit.test.ts`）：`offPalette({materials:[{name:'wood'},{name:'plank_1'},{name:'plank_1'},{name:'navy'},{name:'wall_cream'}]})` 等於 `['plank_1','wall_cream']`；`offPalette({})` 為 `[]`；`PALETTE` 含 `'navy'` 與 `'wall_white'`。
- [ ] **Step 2: 跑確認失敗** — Run: `npx vitest run tests/scripts/styleAudit.test.ts`；Expected: FAIL（模組不存在）。
- [ ] **Step 3: 實作** `palette.ts`、`offPalette`（解析 GLB 前 JSON chunk 的方法同 `scripts/build-species.ts` 的風格，用 `node:fs`）與寫報告的主程式（`import.meta` 判斷直接執行）。
- [ ] **Step 4: 跑測試** — Run: `npx vitest run tests/scripts/styleAudit.test.ts`；Expected: PASS。
- [ ] **Step 5: 產出報告與風格規則** — Run: `npm run audit:style`；檢視 `style-audit.md`。再寫 `style-guide.md`（繁中，一頁）：色票清單與用途、地板只用磚家族、牆＝白牆＋海軍藍帶＋木頂、收邊與遮陽棚的藍白配色、綠色只給植物、給 Meshy 的共通風格詞（沿用 `docs/art-prompts/3d-models.md` 的 "soft pastel cel-shaded…" 並加上「只用色票內的材質」）。
- [ ] **Step 6: 全套** — Run: `npx vitest run && npx vue-tsc --noEmit`；Expected: PASS。
- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat(style): shared palette, off-palette audit and a style guide"`

---

### Task 3: 商店房間零件（純資料）

**Files:**
- Create: `src/scenes/shop3d/shopRoom.ts`（本任務只寫純資料部分）
- Test: `tests/scenes/shopRoom.test.ts`

**Interfaces:**
- Consumes: `SHOP`（Task 4 之前先在 `shopRoom.ts` 內以 `SHOP_AT = { x: 11.6, z: -7.1 }` 常數寫死，Task 4 改由 `hall.ts` 匯出的 `SHOP` 取代並刪此常數）。
- Produces:
  ```ts
  export type RoomMaterial = 'wall_white' | 'navy' | 'wood' | 'tile_beige' | 'tile_beige_alt' | 'wood_dark' | 'teal_trim'
  export interface RoomPart { name: string; material: RoomMaterial; size: [number, number, number]; at: [number, number, number] } // 世界座標，at 是方塊中心
  export const SHOP_ROOM = { w: 5.14, d: 4.14, wallH: 2.88 } as const
  export function shopRoomParts(): RoomPart[]
  ```
  零件：地板板（`wood_dark` 厚 0.2 的底板）＋棋盤磚（`tile_beige`／`tile_beige_alt`，每格 0.5 m，兩種材質各合成一個零件列表或以 `kind` 區分，實作者自定，但總覆蓋 `SHOP_ROOM.w × d`）、北牆與西牆（`wall_white` 厚 0.2 高 `wallH`）、牆上的 `navy` 帶（離地 1.0–1.3）與 `wood` 頂（厚 0.08）、西牆上的圓窗框（`teal_trim`，以方塊近似或交由 Task 4 用圓環；零件描述只放 `teal_trim` 的環外框尺寸）。南、東側**沒有牆**（相機規則）。

- [ ] **Step 1: 寫失敗測試**（`tests/scenes/shopRoom.test.ts`）：
  - 所有零件都落在房間外框內（x 9.03–14.17、z −9.17 – −5.03，牆厚外凸容許 0.25）。
  - 沒有任何零件的 z 最大面超過 −5.03 + 0.25 的南側（無南牆）、x 最大面超過東側 14.17 + 0.25（無東牆）。
  - 牆高等於 `SHOP_ROOM.wallH`（2.88）；西牆零件的 x 範圍包含 `[8.9, 9.2]` 的一部分（與 `EXTRA_OBSTACLES` 的西牆障礙重疊）。
  - 材質名全都屬於 `RoomMaterial` 且全在 `PALETTE`。
  - 地板磚覆蓋面積 ≈ `w × d`（容許 1%）。
- [ ] **Step 2: 跑確認失敗** — Run: `npx vitest run tests/scenes/shopRoom.test.ts`；Expected: FAIL（模組不存在）。
- [ ] **Step 3: 實作** `SHOP_ROOM`、`shopRoomParts()`。
- [ ] **Step 4: 跑測試與全套** — Run: `npx vitest run && npx vue-tsc --noEmit`；Expected: PASS。
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(shop): data for a shop room built from the hall's own walls and tiles"`

---

### Task 4: 把商店房間接進場景、拿掉木屋

**Files:**
- Modify: `src/scenes/shop3d/shopRoom.ts`（加 `buildShopRoom`）、`src/scenes/shop3d/hall.ts`（匯出 `SHOP`、刪除 `shop_room` 擺設）、`src/scenes/shop3d/Shop3DScene.ts`
- Test: `tests/scenes/hall.test.ts`

**Interfaces:**
- Consumes: Task 3 的 `shopRoomParts`、`SHOP_ROOM`。
- Produces: `export function buildShopRoom(T: THREE, materials: Map<string, THREE_NS.Material>): THREE_NS.Group`。材質從已載入的 `kit_wall_straight.glb`（`wall_white`、`navy`、`wood`）與 `kit_floor_lobby.glb`（`tile_beige`、`tile_beige_alt`、`wood_dark`）與 `kit_wall_porthole.glb`（`teal_trim`）**取同名材質**（用 `hallLoader.ts` 新增的 `materialsByName(root: THREE_NS.Object3D): Map<string, THREE_NS.Material>`），所以顏色與展館牆完全同源；找不到的名稱用 `MeshStandardMaterial` 灰色後備。

- [ ] **Step 1: 寫失敗測試**（`tests/scenes/hall.test.ts`）：
  - `PLACEMENTS` 沒有任何 `file === 'shop_room_diorama.glb'`。
  - 商店內每個道具擺設（id 以 `shop_` 開頭且有 footprint）的占地都落在 `SHOP_ROOM` 外框內。
  - `obstacleRects(false)` 仍含西牆障礙（`minX 8.9`、`maxX 9.2`）。
  - 櫃台熱點 `stand` 可由 `findPath(START, stand, obstacleRects(false), HALL_BOUNDS)` 走到（既有測試保留）。
  - `hallLoader` 的 `materialsByName`：用假 root（`traverse` 假物件，同 `hallLoader.test.ts` 的風格）回傳以名稱為鍵的 Map，重複名稱取第一個。
- [ ] **Step 2: 跑確認失敗** — Run: `npx vitest run tests/scenes/hall.test.ts tests/scenes/hallLoader.test.ts`；Expected: FAIL。
- [ ] **Step 3: 實作**
  - `hall.ts`：`export const SHOP`（原本的 const 改匯出）；刪除 `shop_room` 那行；`WORLD_FILES` 不再需要 `shop_room_diorama.glb`（若有登記就移除；檔案本身留在 `public/` 不刪，避免使用者資產被動）。`shopRoom.ts` 的 `SHOP_AT` 改用 `SHOP`。
  - `buildShopRoom`：每個零件一個 `BoxGeometry` 網格，依材質名取共用材質；棋盤磚用 `InstancedMesh` 或合併，避免上百個網格；西牆圓窗用 `TorusGeometry`（`teal_trim`）＋一片淺藍半透明圓盤；加入 `shop_awning.glb`（已載入的世界模型，`instantiate`）掛在北牆櫃台上方當招牌，位置 `(SHOP.x - 1.4, 0, -9.0)`、朝 +Z，先用該值，截圖不順再調。
  - `Shop3DScene.ts`：初始化擺設迴圈之後 `scene.add(buildShopRoom(...))`；teardown 時釋放它建立的幾何（材質是共用的，**不要**在這裡 dispose）。
- [ ] **Step 4: 跑測試與全套** — Run: `npx vitest run && npx vue-tsc --noEmit`；Expected: PASS。
- [ ] **Step 5: 瀏覽器確認** — Playwright：`window.__hall.focus({x:11.6,z:-7},9)` 截圖商店；牆色、藍帶、木頂與大廳牆一致，招牌不遮住櫃台，企鵝與櫃台都看得到，西牆的圓窗在位。再截全景確認商店與展館看起來是同一棟。
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat(shop): the shop is a room of the hall, built from the hall's own walls and tiles"`

---

### Task 5: 電腦視角：預設更近、跟隨館長、鍵盤平移、標籤大小

**Files:**
- Modify: `src/scenes/shop3d/hall.ts`（常數與純函式）、`src/scenes/shop3d/Shop3DScene.ts`
- Test: `tests/scenes/camera.test.ts`（新）、`tests/scenes/hall.test.ts`（更新舊的鏡頭斷言）

**Interfaces:**
- Produces（皆在 `hall.ts`）：
  - `CAM_LIMITS = { minDist: 6, maxDist: 24, initialDist: 10 }`；`INITIAL_TARGET` 改為 `START`。
  - `followStep(current: Point2, goal: Point2, dtMs: number): Point2`：指數趨近，時間常數 260 ms（`1 - exp(-dt/260)`），`dtMs <= 0` 回傳 current。
  - `keyPanDelta(dir: { x: -1 | 0 | 1; y: -1 | 0 | 1 }, dist: number, dtMs: number): Point2`：`y = -1` 是畫面上方（W／↑）＝沿相機視線方向的地面投影往前；`x = 1` 是畫面右方；速度 `0.9 × dist` 公尺／秒；對角線不加快（正規化）。
  - `labelScale(dist: number): number`：`Math.min(1.6, Math.max(1, dist / 11.5))`。
- 場景：旗標 `follow: boolean`（預設 true）；玩家拖曳平移或按方向鍵時設 false；點地板開始走路或按 `F` 時設 true；佈置／整理／換地磚模式啟動時不跟隨（不改旗標，只是 frame 內跳過）。

- [ ] **Step 1: 寫失敗測試**（`tests/scenes/camera.test.ts`）：
  - `CAM_LIMITS.maxDist <= 24`、`clampDist(100)` 為 24、`clampDist(1)` 為 6。
  - `followStep({x:0,z:0},{x:10,z:0},16)` 的 x 在 (0,10)；多次迭代（模擬 2 秒）後與目標距離 < 0.05；`dtMs=0` 不動；目標相同不動。
  - `keyPanDelta({x:0,y:-1}, 10, 1000)` 的長度 ≈ 9，且與 `-(CAM_DIR.x, CAM_DIR.z)` 正規化後的內積 > 0.99；`{x:1,y:0}` 與相機右方向內積 > 0.99；`{x:1,y:-1}` 的長度 ≈ 9（不比單軸快）；`{x:0,y:0}` 為 (0,0)。
  - `labelScale(11.5) === 1`、`labelScale(24) === 1.6`、`labelScale(6) === 1`。
  - 舊的鏡頭斷言（`hall.test.ts` 裡 `initialDist`／`maxDist`／`INITIAL_TARGET`）改成新值並記 ruling。
- [ ] **Step 2: 跑確認失敗** — Run: `npx vitest run tests/scenes/camera.test.ts tests/scenes/hall.test.ts`；Expected: FAIL。
- [ ] **Step 3: 實作** 純函式與常數。
- [ ] **Step 4: 場景接線** — `frame`：`if (this.follow && !this.building() && moving) this.camTarget = clampTarget(followStep(this.camTarget, this.pos, dt))`（`building()` 為任一佈置模式啟動）；`onMove` 的拖曳平移分支與方向鍵設 `follow = false`；點地板走路的位置（設定 `this.route` 處）與 `F` 鍵設 `follow = true`；`keydown`／`keyup` 追蹤 WASD／方向鍵按住狀態，`frame` 內每幀 `camTarget += keyPanDelta(...)`；標籤精靈存進 `rt.labelSprites`，相機距離改變時 `scale = base × labelScale(dist)`。窄螢幕分支（`w/h < 0.8`）維持原行為。
- [ ] **Step 5: 跑測試與全套** — Run: `npx vitest run && npx vue-tsc --noEmit`；Expected: PASS。
- [ ] **Step 6: 瀏覽器確認** — Playwright 1280×720 與 2000×1022：開場截圖（館長在中央、人物與標籤看得清）；`walkTo` 到商店後截圖確認鏡頭跟過去；拖曳後再走路驗證跟隨暫停／恢復（讀 `window.__hall` 的旗標或相機目標）。
- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat(camera): closer start, follows the keeper, WASD pan, readable labels"`

---

### Task 6: 所有人物走路動畫

**Files:**
- Modify: `src/scenes/shop3d/walk.ts`（`walkPose`、`settle`）、`src/scenes/shop3d/billboard.ts`（`setPose` 加 `roll`、`shadow`）、`src/scenes/shop3d/Shop3DScene.ts`
- Test: `tests/scenes/walk.test.ts`

**Interfaces:**
- Consumes: 既有 `walkBob`（保留，不刪，舊測試仍通過）。
- Produces（`walk.ts`）：
  ```ts
  export interface WalkPose { lift: number; squash: number; roll: number; shadow: number }
  /** amp 0..1 是動作強度（走起來漸入、停下漸出）；framed 表示該角色有走路圖（搖擺減半）。 */
  export function walkPose(walkedMetres: number, amp: number, framed: boolean): WalkPose
  /** 強度往目標（moving ? 1 : 0）靠近，時間常數 120 ms。 */
  export function settle(amp: number, moving: boolean, dtMs: number): number
  ```
  `walkPose`：步長 0.5 m 一步；`lift = 0.07·|sin(πw/0.5)|·amp`；`squash = 1 − 0.05·|sin(πw/0.5)|·amp`；`roll = (framed ? 0.03 : 0.07)·sin(2πw/1.0)·amp`（弧度，左右交替）；`shadow = 1 − 0.15·|sin(πw/0.5)|·amp`（腳離地時影子縮小）。`amp = 0` 時四個值恆為 `(0,1,0,1)`。
  `billboard.setPose(pose: { lift; squash; facing; roll?: number; shadow?: number })`：`roll` 繞腳底轉（轉 `lifter` 的 z 軸），`shadow` 縮放影子網格。

- [ ] **Step 1: 寫失敗測試**（`tests/scenes/walk.test.ts`）：
  - `walkPose(0.37, 0, false)` 等於 `{lift:0, squash:1, roll:0, shadow:1}`（amp=0 完全靜止）。
  - amp=1 時，`w` 掃 0..3 步長 0.07：`lift` 在 [0, 0.07]、`squash` 在 [0.95, 1]、`shadow` 在 [0.85, 1]、`|roll|` ≤ 0.07。
  - 左右交替：`walkPose(0.25,1,false).roll > 0.06`、`walkPose(0.75,1,false).roll < −0.06`。
  - `framed=true` 的 `|roll|` 最大值嚴格小於 `framed=false`。
  - `settle(0, true, 120)` 在 (0.5,0.75)（時間常數 120 ms 約 63%）；連續 1 秒後 > 0.99；`settle(1, false, 1000)` < 0.01；`dtMs=0` 不變。
  - 既有 `walkBob` 測試仍通過。
- [ ] **Step 2: 跑確認失敗** — Run: `npx vitest run tests/scenes/walk.test.ts`；Expected: FAIL。
- [ ] **Step 3: 實作** `walkPose`、`settle`；`billboard.setPose` 加 `roll`、`shadow`（沒給就維持 0／1，舊呼叫不受影響）。
- [ ] **Step 4: 場景接線** — 館長：`this.keeperAmp = settle(this.keeperAmp, moving, dt)`，`setPose({ ...walkPose(this.walked, this.keeperAmp, keeperHasFrames), facing })`；訪客：每位 `v.amp` 同理（`framed` 由該角色的 `CharacterSprite` 是否載入走路圖決定，於 `characterSprite.ts` 新增 `hasWalkFrames(): boolean`，載入完成才為真）。企鵝老闆不動，維持現狀。
- [ ] **Step 5: 跑測試與全套** — Run: `npx vitest run && npx vue-tsc --noEmit`；Expected: PASS。
- [ ] **Step 6: 瀏覽器確認** — Playwright：讓館長 `walkTo` 長距離，在走路中連拍 3 張（間隔 150 ms）確認姿勢有左右傾斜與起伏；停下後 500 ms 再拍一張確認恢復直立；對有走路圖的訪客（如 `visitor_kid`）同樣拍，確認換幀仍正常。
- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat(walk): everyone sways and steps while walking, and settles when they stop"`

---

### Task 7: 文件、建置、部署

**Files:**
- Modify: `README.md`、`docs/art-prompts/ALL-TO-ADD.md`（若列出走路圖與商店房間就更新）
- 最終：`npm run build`、推送、部署確認

- [ ] **Step 1: README** — 更新：地板統一（咖啡園為磚面，草地與木地板仍可在「換地磚」選）、商店是展館的房間、視角（預設更近、跟隨館長、WASD／方向鍵平移、`F` 回到館長）、走路動畫、風格規則與離群清單的位置（`docs/art-prompts/style-guide.md`、`style-audit.md`）、`npm run audit:style`、走路圖提示詞在 `docs/art-prompts/walk-frames.md`。
- [ ] **Step 2: 全套** — Run: `npx vitest run && npx vue-tsc --noEmit && npm run build`；Expected: 全部 PASS、build 成功。
- [ ] **Step 3: 最終前後對照截圖** — 桌面 1280、2000 寬與手機直向各一張全景與商店特寫。
- [ ] **Step 4: Commit 與推送** — `git add -A && git commit -m "docs: hall unify, camera and walk"`；`git push -u origin claude/magical-lovelace-l0m47o`；`git fetch origin main` 後若可快轉則 `git push origin HEAD:main`（使用者已授權直接推 `main`），否則先合併再測再推；確認 Deploy workflow 成功。
