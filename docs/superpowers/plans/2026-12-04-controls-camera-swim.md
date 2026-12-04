# 鏡頭邊界、鍵盤操控、游標、魚游動 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** 修掉鏡頭空白、加入 WASD 走路與快捷鍵、專屬游標、讓魚真的在游。
**Architecture:** 純函式放 `hall.ts` / `walk.ts` / 新檔 `swim.ts` / `ui/shortcuts.ts` / `ui/cursors.ts`，場景只接線。
**Tech Stack:** Vue 3、three.js（延遲載入）、Vitest。
**Spec:** `docs/superpowers/specs/2026-12-04-controls-camera-swim-design.md`

## Global Constraints
- UI 與文件用繁體中文；GLB 約定與 `SAVE_VERSION` 不動；不新增相依套件。
- 每個 Task 結束跑 `npx vitest run`、`npx vue-tsc --noEmit`；全部完成後 `npm run build`。

## Review Focus
- 21:9 寬螢幕、最大縮放、目標在館角時，畫面可見地面仍在補景內。
- 同時按住 WASD 與方向鍵、視窗失焦（blur）後按鍵殘留。
- 對話框或輸入框開啟時按 W／E／1／2 不應動作。
- 撞角落時館長不得卡進家具或離開館區。
- 2D 魚缸裡蛋、病魚、被逗的魚仍正常（擺動不得破壞既有 tease／swimStep 測試）。

### Task 1: 鏡頭邊界與館外補景
**Files:** Modify `src/scenes/shop3d/hall.ts`, `src/scenes/shop3d/Shop3DScene.ts`; Test `tests/scenes/camera.test.ts`, `tests/scenes/hall.test.ts`, `tests/scenes/plaza.test.ts`
**Interfaces:** Produces `SKIRT_MARGIN = 40`, `viewFootprint(dist: number, aspect: number): Rect`（相對目標的可視地面範圍）, `CAM_LIMITS.maxDist = 18`, `clampTarget` 的範圍＝`HALL_BOUNDS`。
- [ ] 測試：`CAM_LIMITS.maxDist` 為 18；`clampTarget({x:999,z:-999})` 等於 `HALL_BOUNDS` 的角；對 4 個館角、dist ∈ {minDist, initialDist, maxDist}、aspect ∈ {1.0, 16/9, 21/9}，`viewFootprint` 平移到目標後都落在 `HALL_BOUNDS` 外延 `SKIRT_MARGIN` 的矩形內；`viewFootprint` 在 dist=10、aspect=16/9 時前方（−x,−z）約 13.7 m、後方約 5.2 m（±0.2）。plaza 測試的縮放斷言改為 `≥ 16`。
- [ ] 實作 `viewFootprint`（四個畫面角射線對地面求交，取 min/max）、常數、`TARGET_AREA = HALL_BOUNDS`；Scene 加一片 `HALL_BOUNDS ± SKIRT_MARGIN` 的地面（略低於館內地面、不接收陰影、顏色取調色盤的石岸色）。
- [ ] 跑測試；截圖（館角＋最大縮放）確認無空白；commit。

### Task 2: WASD 走路與互動鍵
**Files:** Modify `walk.ts`, `hall.ts`, `Shop3DScene.ts`, `src/App.vue`; Test `tests/scenes/walk.test.ts`, `tests/scenes/camera.test.ts`, `tests/scenes/hall.test.ts`
**Interfaces:** Produces `slideMove(pos: Point2, delta: Point2, rects: readonly Rect[], bounds: Rect): Point2`; `keyWalkDelta(dir, speed, dtMs): Point2`（與 `keyPanDelta` 共用方向換算）; `nearestHotspot(pos: Point2, maxDist: number): Hotspot | null`; `WALK_SPEED=2.6`、`RUN_SPEED=4.2`; Hook `near?(label: string | null): void`。
- [ ] 測試：自由移動＝直接相加；撞牆沿著牆滑（只保留可走的分量）；結果永遠在 `isFree`（含館界）；`keyWalkDelta` W 與 `keyPanDelta` 同方向、斜向不加速、零向量為 0；`nearestHotspot` 在 2.2 m 內回傳最近者，否則 null。
- [ ] 實作；Scene：WASD 走（取消 route／pending、`follow=true`、`walked` 累加、Shift 跑）、方向鍵平移、E／空白互動（`walkTo(spot.stand, spot.action)`，附近沒有就 `say`）、附近名稱變化時呼叫 `near`；對話框開啟（`[role=dialog]`）或輸入元件聚焦時忽略；`blur` 清按鍵。App 顯示「E 互動：名稱」提示。
- [ ] 跑測試；Playwright 按 W 驗證位置改變且鏡頭跟隨、撞家具不穿透；commit。

### Task 3: 全域快捷鍵與說明
**Files:** Create `src/ui/shortcuts.ts`, `src/ui/ShortcutsSheet.vue`; Modify `src/App.vue`, `hall.ts`(zoom), `Shop3DScene.ts`; Test `tests/ui/shortcuts.test.ts`, `tests/scenes/camera.test.ts`
**Interfaces:** Produces `shortcutFor(key: string, ctx: {typing: boolean; overlay: boolean; scene: SceneId; building: boolean}): ShortcutAction | null`, `ShortcutAction = 'tank2d'|'aquarium3d'|'build'|'orders'|'memorial'|'backup'|'help'|'close'`; `zoomStep(dist: number, dir: 1 | -1): number`（乘 0.85／1/0.85 並夾在範圍內）。
- [ ] 測試：1→tank2d、2→aquarium3d、b 只在 3D 且未佈置時→build、o→orders、m→memorial、k→backup、? →help；typing 時全部 null（Esc 除外？不：typing 時一律 null）；overlay 開啟時只有 Esc→close 與 ? 外皆 null；`zoomStep` 受 min／maxDist 夾住。
- [ ] 實作 + 接線；分頁按鈕 `title` 加按鍵；ShortcutsSheet 列出全部按鍵（含 WASD／方向鍵／E／F／＋－／R／Z／Delete）；＋／－ 縮放在 Scene 處理。
- [ ] 跑測試；commit。

### Task 4: 專屬游標與目的地水波
**Files:** Create `src/ui/cursors.ts`; Modify `src/App.vue`(global css), `Shop3DScene.ts`, `src/main.ts`; Test `tests/ui/cursors.test.ts`, `tests/scenes/hall.test.ts`
**Interfaces:** Produces `CURSOR_NAMES = ['arrow','hand','grab','grabbing','build']`, `cursorCss(name): string`（`url("data:image/svg+xml,…") hx hy, fallback`）, `installCursors(root: HTMLElement): void`（設 `--cursor-*` CSS 變數）, `rippleAt(ageMs: number): {scale: number; opacity: number}`（0→800 ms，scale 0.3→1.4、opacity 1→0，之後 opacity 0）。
- [ ] 測試：每個游標 SVG 以 `<svg` 開頭、寬高 ≤ 32、熱點在範圍內、URL 內無未編碼的 `#`／`<`／`"`；`rippleAt` 端點與單調性。
- [ ] 實作：畫 5 個 SVG（海洋配色）；全域 CSS：body 用 arrow，`button,[role=button],label,select,a` 用 hand（!important 蓋過元件的 pointer）；Scene：滑鼠（非 touch）移動時節流 raycast，可互動物上＝hand，拖曳＝grabbing，佈置模式＝build；點地面走路時出現水波圈。
- [ ] 跑測試；截圖；commit。

### Task 5: 魚的游動（2D＋3D）
**Files:** Create `src/scenes/swim.ts`; Modify `billboard.ts`, `tankWater.ts`, `tank2d/motion.ts`, `Tank2DScene.ts`; Test `tests/scenes/swim.test.ts`, `tests/scenes/motion.test.ts`, `tests/scenes/billboard.test.ts`
**Interfaces:** Produces（`swim.ts`）`tailWave(tSec: number, speed: number, phase: number): number`（−1..1，頻率 = 2.2 + 3×speed Hz 之內）; `bendOffset(u: number, wave: number, amp: number): number`（u=0 頭、1 尾，`amp·u²·wave`）; `stepTurn(scaleX: number, want: 1 | -1, dtMs: number): number`（0.3 s 內從 ±1 到 ∓1，必經過 0，不越界）; `stepWander(s: WanderState, box: {min: V3; max: V3}, style: {speed: number}, dtMs: number, rand: () => number): WanderState`；`Billboard.setBend(wave: number, amp: number): void`；`Swimmer`（2D）新增選填 `wy?`、`wt?`、`face?`。
- [ ] 測試：`tailWave` 有界且與 phase 有關；`bendOffset` 頭端 0、尾端最大；`stepTurn` 單調、經過 0、300 ms 後到位；`stepWander` 在 5000 步內永遠在 box 內、會抵達目標並換目標、速度 ≤ 上限、同 rand 序列結果相同；`setBend` 後尾端頂點位移、頭端不動；2D `swimStep` 帶 band 時 y 會變動且仍在界內，未帶 band 時行為與舊測試完全一致；被逗的魚（boost）不受漫遊影響。
- [ ] 實作：`PlaneGeometry(1,1,8,1)` 與 `setBend`；FishSwarm 用 `stepWander`＋`tailWave`＋`stepTurn`＋依垂直速度 `roll`；2D：漫遊 y、傾斜、12 切片擺動、`stepTurn` 轉身；`animStyle` 決定速度與擺動幅度（`glass_stick`／水母擺幅小）。
- [ ] 跑全部測試；Playwright 連拍兩張 3D 與 2D 截圖確認魚形變；commit。

### Task 6: 文件、建置、部署
- [ ] README 加操作表；`npm run build`；全測試；合併到 main 並推送；確認部署成功。
