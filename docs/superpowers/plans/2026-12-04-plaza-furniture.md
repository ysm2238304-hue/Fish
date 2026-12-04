# 海生館大廣場・家具商店・展示缸 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把展館南側重構成一座漂亮的水族海生館大廣場；玩家能用金幣在「家具商店」買家具並自己擺放；再用可購買的展示缸模組提高各區的展出上限。

**Architecture:** 三個階段、各自可獨立上線。P1 主要改場景資料（`hall.ts` 的擺設、地面、邊界、訪客停留點），只多一個存檔欄位 `market`（市集是否解鎖）。P2 新增家具目錄（`src/data/furniture.ts`）、存檔欄位 `furniture`、純函式的擺放規則（含「不得堵死」的連通檢查）、3D 場景的動態擺設與佈置模式。P3 把「展出上限」從常數改成「基本上限＋已擺放的展示缸容量」，並讓 3D 魚群依缸分配。

**Tech Stack:** Vue 3 + Vite + TypeScript、three.js（懶載入）、Vitest（純邏輯）、Playwright（截圖驗證）。

**Spec:** 這份方案依據使用者在對話中的決定（沒有另外的 spec 檔）：
1. 以電腦版為主。
2. 廣場重構成新地形，以漂亮水族海生館的大廣場來建構。
3. 四項決定都照建議：展示缸＝可購買的容量模組；地面家具自由擺、牆面家具只能用固定掛點；家具小幅影響收益且有上限；我之前放好的擺設保留當附贈，只有新買的可搬動。

## Global Constraints

- 介面與提示文字一律繁體中文。
- 3D 模型慣例：公尺、Y 向上、正面 +Z、原點在底部中心（牆面件原點在牆背面中心，吊件原點在頂端，地磚頂面在 y=0）。
- 相機固定從 `CAM_DIR=(0.55,0.8,1)` 看向西北：**南側與東側不能立高牆**（會擋住畫面），高牆只放在北側與西側。
- 存檔 `SAVE_VERSION` 維持 1，新欄位全部在 `parseSave` 給預設值（舊存檔必須能讀）。
- 路徑搜尋的格線快取以「障礙陣列的物件身分」為鍵：障礙變動時必須建立新陣列。
- 家具總數上限 `MAX_FURNITURE = 60`；擺放格距 0.5 m；旋轉 0–3（每次 90°）。
- 魅力上限 `CHARM_CAP = 60`；展示缸總數上限 `MAX_TANK_MODULES = 8`。
- 不新增依賴；新增的錯誤碼要同步加到 `src/game/shopActions.ts` 與 `tests/game/shopActions.test.ts`。
- 商業數字（價格、魅力）是初值，實玩後調整，集中放在 `src/data/furniture.ts` 一處。
- 每個 Task 結束都跑 `npx vitest run`、`npx vue-tsc --noEmit`；P1/P2/P3 各階段結束再跑 `npm run build` 並用 Playwright 截圖確認。

## Review Focus

1. 玩家把訪客停留點、商店櫃台、入口或隧道前的通道擺死 → 擺放被拒絕（`blocked`），不能讓任何關鍵點從出生點走不到。
2. 舊存檔沒有 `furniture` 欄位、或欄位裡有不存在的家具 id / 超出範圍的座標 → 讀檔不當機，壞項目被丟掉。
3. 金幣不足、超過 60 件上限、同一格重疊擺放、擺到禁建區 → 各有明確錯誤碼，存檔不變。
4. 魅力無限疊加把收益滾雪球 → 魅力封頂，訪客數與打賞冷卻有硬上限。
5. 撿起展示缸後，展出的魚比新上限多 → 拒絕撿起（`cap-in-use`），不可讓魚憑空消失或超出上限。
6. 某個家具模型載入失敗 → 場景略過它，其他擺設與遊戲照常。

---

## 檔案結構

| 檔案 | 責任 |
|---|---|
| `src/scenes/shop3d/hall.ts`（改） | 固定擺設 `PLACEMENTS`、邊界、熱點、`obstacleRects`；P1 重排，P2 起只放「附贈固定擺設」 |
| `src/scenes/shop3d/plaza.ts`（新） | 廣場的常數：格線欄列、地面種類、可建區 `BUILD_AREA`、禁建區 `NO_BUILD`、牆面掛點 `MOUNTS`（純資料） |
| `src/scenes/shop3d/visitors.ts`（改） | 訪客停留點、入口 `ENTRANCE`；P2 起加動態座位點與魅力效果函式 |
| `src/data/furniture.ts`（新） | 家具目錄 `FURNITURE`（id、名稱、檔案、類別、價格、魅力、佔地、擺法 kind、座位數、展示缸容量） |
| `src/game/furniture.ts`（新） | 買、擺、移、收：`buyFurniture` `placeFurniture` `moveFurniture` `stowFurniture`、魅力 `charmOf` |
| `src/scenes/shop3d/placement.ts`（新） | 擺放規則純函式 `canPlace`、吸附 `snap`、旋轉佔地 `footprintRect` |
| `src/scenes/shop3d/Shop3DScene.ts`（改） | 渲染玩家家具、動態障礙、佈置模式（滑鼠游標預覽、點擊放置、R 旋轉、右鍵/Del 收回）、展示缸槽位 |
| `src/ui/FurnitureSheet.vue`（新） | 商店的「家具」分頁與庫存 |
| `src/storage/{types,migrate}.ts`、`src/game/{newSave,game}.ts`（改） | 存檔欄位 `furniture` `furnitureStock`、`tankZones` |
| `docs/art-prompts/ALL-TO-ADD.md`（改） | G 批：4 種展示缸；H 批：廣場地磚與廊架（只寫作圖方向） |

---

# P1：水族海生館大廣場與海洋市集（場景為主，存檔只加 `market`）

**已交付可用的美術（V12，G1 包，已在 `public/assets/models/`）**

| 檔案 | 實測 | 用途 |
|---|---|---|
| `gate_aquarium_main.glb` | 6.04×4.2×1.36 m，正面 +Z；兩側門柱 x∈±[1.57, 3.02]、中間通道淨寬 3.1 m；頂有鯨魚冠飾 | 展館正面大門（拱門，不擋視線） |
| `gate_ticket_booth.glb` | 2.2×2.54×1.67 m | 大門旁的售票亭 |
| `plaza_steps_wide_6m.glb` | 6.02×0.75×1.82 m；中央三階往 **-z 方向升高**（z=+0.9 高 0.15、z=-0.9 高 0.45），兩端花槽高 0.75 | 大門前的迎賓階梯 |
| `plaza_tile_compass_6m.glb` | 6×6 m 地磚，頂面 y≈0，中央羅盤圓徽 | 噴泉廣場中心 |
| `plaza_tile_wave_6m.glb` | 6×6 m 地磚，波浪帶 | 廣場兩側 |
| `plaza_tile_waterfront_6m.glb` | 6×6 m；步道在 z -3~1.27、**海面在 z 1.02~3（+z 側，高 -0.07，不可走）**、欄樁高 0.59 | 海岸步道 |

**新地形（世界座標，格子 6 m；相機從東南看向西北）**

```
        x: -9      -3       3        9      15       21
z=-9  ┌────────┬────────┬────────┬────────┬────────┐
      │ 珊瑚廳 │ 淡水廳 │ 水母廳 │ 進貨商店│ 倉庫後院│ ← 北排不動；後院用圍欄封住
z=-3  ├────────┼────────┼────────┼────────┼────────┤
      │ 大廳（舊，鯨魚噴水池換小噴泉）│ 店前空地│ 市集街 │ 海
z=3   ├──────矮牆──[大門+階梯]──矮牆──┼────────┼────────┤  ← 展館正面：大門取代 x=0 的矮牆
 隧道 │ 隧道前 │ 波浪磚 │ 羅盤磚 │ 波浪磚 │ 草地   │ 海岸   │ 海
 z -3~9│        │（鯨魚噴水池在羅盤磚中心 (0,12)）│ 咖啡花園│ 步道   │
      ├────────┤        │        │        │        │
 高牆 │        │                            │        │ 海
 z 9~21│        │ 波浪磚 │ 大理石 │ 波浪磚 │ 草地   │ 海岸   │ 海
      └────────┴────────┴─[街口]──┴────────┴────────┘  ← 南緣：矮欄杆，x -3~3 留 6 m 街口
```

- **市集擴建（x 15~21）：** 一開始用施工圍欄擋住，口碑 ★3 並付 800 金幣後解鎖（`unlockMarket`）。未解鎖時只是一塊障礙矩形，解鎖後移除，不改地圖邊界。
- 東欄 x=18、z=0/6/12/18：`plaza_tile_waterfront_6m` 轉 `rotY=π/2`（海面朝東，x 19~21 不可走）。市集街 = x 15~19 的步道帶，擺小吃推車、商品桌、貨架、遮陽。

- 新邊界：`HALL_BOUNDS = { minX: -8.7, maxX: 20.6, minZ: -8.7, maxZ: 20.4 }`。
- 地面：
  - 廣場 x=-6/0/6、z=6/12/18：(0,12) 用 `plaza_tile_compass_6m`；(±6, 12)、(±6, 18)、(±6, 6) 用 `plaza_tile_wave_6m`（左右鏡射或轉 π 增加變化）；(0,6)、(0,18) 用 `kit_floor_lobby.glb`。
  - x=12、z=6/12/18：`kit_floor_grass_6m.glb`（咖啡花園）。x=12、z=0 的商店前空地維持現狀（草地小徑）。
  - x=18、z=0/6/12/18：`plaza_tile_waterfront_6m` 轉 `rotY=π/2`（海面朝東）。海面 x≥19.0 要加障礙（不可走）。
- 展館正面（z=3 線）：`gate_aquarium_main` 放 (0, 3)，朝南（rotY 0），障礙只有兩個門柱（各 1.45×0.94）；`gate_ticket_booth` 放 (-4.4, 4.2)；`plaza_steps_wide_6m` 放大門前 (0, 4.5)（朝北升高，與大門銜接）；x=±6 的矮牆 `low_wall_-6`、`low_wall_6` 保留當大門兩翼，x=0 那段與 `low_corner_se` 移除。
- 階梯高度：階梯是會升高的，所以加一個純函式 `groundHeight(x, z)`（階梯範圍內依 z 內插 0.15~0.45，其餘 0），館長與訪客的 y 都加上它，不然腳會陷進階梯。大門內側就是大廳（高度 0），階梯頂與門檻之間的落差由 `groundHeight` 在門檻處平順下降。
- 西側（高牆，相機看不到背面）：`hall_ocean_tunnel.glb` 轉 `rotY=π/2`、z 中心 3（覆蓋 z -3~9）；z 9~21 用兩段 `kit_wall_straight.glb` 轉 `π/2`（含 4 個牆面掛點）。牆背面貼在 x=-9。舊的 `hall_entrance.glb` 不用了（檔案保留）。
- 南緣：`kit_railing_straight.glb` 欄杆沿 z=20.9，x -3~3 留 6 m 街口，兩側各一根路燈與花槽。
- 舊的 `wall_w2`（舷窗牆）、`corner_sw`、`low_wall_0`、`low_corner_se`、商店前空地的 `annex` 方塊（6×0.2×2）移除；沙發角落搬到隧道前。
- 區域擺設（現有模型，不需新美術）：
  - 噴泉廣場：鯨魚噴水池搬到羅盤磚中心 (0, 12)；四張長椅沿十字軸；四根路燈在外圈；四個花槽。大廳中央改放小噴泉＋圓地毯。
  - 咖啡花園（x=12）：咖啡桌椅 2 組、野餐桌、拍照立牌（原有的搬過來）、花圃、樹。
  - 海岸市集（x=18，解鎖後）：小吃推車、商品桌、貨架、遮陽、長椅面向海、救生圈與船錨當景。
  - 大門前：路標、導覽牌、2 塊海報板、花槽。
  - 隧道前：2 個展示台、導覽牌、2 張長椅、沙發角落。
  - 西牆（z 9~21）：橫幅、救生圈（掛點之後讓玩家自己掛）。
- 訪客：市集解鎖後才去市集的停留點；從南緣街口 `ENTRANCE ≈ (0, 20.2)` 走進來、走出去；停留點增加到約 24 個；`TIP_SPOT_INDEXES` 加上隧道前與噴泉；售票亭前加一個停留點。
- 相機：`INITIAL_TARGET` 與 `CAM_LIMITS.maxDist` 要能一眼看完整座廣場（預計 maxDist 40）。
- 陰影：太陽光的陰影範圍改成跟著相機目標移動（±14 m），貼圖 4096。

### Task 1: 廣場常數、邊界與相機

**Files:**
- Create: `src/scenes/shop3d/plaza.ts`
- Modify: `src/scenes/shop3d/hall.ts`（`HALL_BOUNDS`、`INITIAL_TARGET`、`CAM_LIMITS`）
- Test: `tests/scenes/plaza.test.ts`

**Interfaces:**
- Produces（`plaza.ts`）：
  - `export type Ground = 'lobby' | 'compass' | 'wave' | 'waterfront' | 'grass' | 'wood'`
  - `export const PLAZA_CELLS: readonly { x: number; z: number; ground: Ground; rotY: number }[]`（廣場 12 格＋市集 4 格，中心座標；配置見上圖）
  - `export const PLAZA_AREA: Rect`（x -9~15、z 3~21）、`export const MARKET_AREA: Rect`（x 15~21、z -9~21）、`export const SEA: Rect`（x 19.0~21、z -3~21，不可走）
  - `export const BUILD_AREA: Rect`、`export const NO_BUILD: readonly Rect[]`（隧道前走道、入口前走道、噴泉周圍）
  - `export const MOUNTS: readonly { id: string; x: number; y: number; z: number; rotY: number }[]`（西牆 z 9~21 的 6 個掛點，x=-8.85）
  - `export function groundHeight(x: number, z: number): number`（階梯上的高度，其餘 0）

- [ ] **Step 1: 寫測試** `tests/scenes/plaza.test.ts`：
  - `plaza cells are unique, on the 6 m grid, and cover PLAZA_AREA plus the x=18 column (16 cells)`
  - `BUILD_AREA lies inside HALL_BOUNDS and no NO_BUILD rect leaves BUILD_AREA; MARKET_AREA is inside HALL_BOUNDS and SEA is inside MARKET_AREA`
  - `mount points are on the west wall and 1.2–2.0 m up`、`groundHeight is 0 outside the steps, 0.15 at the south edge of the steps, 0.45 at the north edge, and never negative`
- [ ] **Step 2:** 跑測試確認失敗（`plaza.ts` 不存在）。
- [ ] **Step 3: 實作** `plaza.ts` 常數；`hall.ts` 的 `HALL_BOUNDS` 改為 `{ minX: -8.7, maxX: 20.6, minZ: -8.7, maxZ: 20.4 }`；`CAM_LIMITS.maxDist = 40`；`INITIAL_TARGET` 維持（開場先看大廳），另加 `PLAZA_TARGET`（噴泉廣場中心）供之後的「逛廣場」鏡頭用。
- [ ] **Step 4:** 跑 `npx vitest run tests/scenes`；既有 `hall.test.ts` 的「障礙在邊界內」會因邊界變大仍通過。
- [ ] **Step 5: Commit** `feat(plaza): plaza constants and larger hall bounds`

### Task 2: 地面、牆與邊緣（拆舊、鋪新）

**Files:**
- Modify: `src/scenes/shop3d/hall.ts`（`PLACEMENTS`）、`src/scenes/shop3d/Shop3DScene.ts`（移除 `annex` 方塊）
- Test: `tests/scenes/hall.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `PLAZA_CELLS`（每格含 `file` 與 `rotY`，見 Task 1）。
- Produces: `PLACEMENTS` 內新增 id 規則 `plaza_<ground>_<x>_<z>`；`WORLD_FILES` 自動包含新檔。

- [ ] **Step 1: 寫測試**（加進 `hall.test.ts`）：
  - `every plaza cell has exactly one ground tile`
  - `the old south low wall and west porthole wall are gone`（`low_wall_*`、`wall_w2`、`corner_sw` 不在 `PLACEMENTS`）
  - `no solid prop sits outside the new bounds`（既有「障礙在邊界內」測試涵蓋；確認包含欄杆）
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** 依上方地形圖：為 `PLAZA_CELLS` 產生地磚 placements（檔名 `plaza_tile_*_6m.glb` / `kit_floor_lobby.glb`）；加入南緣欄杆（留街口）、東側海面障礙 `SEA`、西側 z 9~21 的高牆；刪除舊件與 `annex` 方塊。
- [ ] **Step 4:** 跑 `npx vitest run`、`npx vue-tsc --noEmit`；用 Playwright 開 `http://localhost:5173/Fish/`，從 `INITIAL_TARGET` 與 `PLAZA_TARGET` 各截一張確認沒有破洞、沒有 z-fighting、海面在東側。
- [ ] **Step 5: Commit** `feat(plaza): new terrain, edges and west wall`

### Task 3: 大門、售票亭、階梯與西側隧道

**Files:**
- Modify: `src/scenes/shop3d/hall.ts`、`src/scenes/shop3d/Shop3DScene.ts`（建水面、`groundHeight` 套到館長與訪客的 y）
- Test: `tests/scenes/hall.test.ts`、`tests/scenes/plaza.test.ts`

**Interfaces:**
- Consumes: 隧道模型的 `water_volume`（箱）與 `water_volume_pool`；`buildTankWater`、`Bubbles`；Task 1 的 `groundHeight`。
- Produces: `PLACEMENTS` 內 `gate_main`、`gate_booth`、`plaza_steps`、`hall_tunnel`（`zone` 先不設，P3 才給魚）；可選欄位 `water?: 'box' | 'cylinder'`；新熱點 `tunnel`（點擊時只說一句 `say`，不開魚缸）。

- [ ] **Step 1: 寫測試**：`the gate stands on z=3 facing south and its two pillars block but the 3.1 m opening is walkable`、`the keeper can walk from START through the gate to the compass tile and back`、`the sea rect is never reachable`、`the tunnel faces east (rotY = π/2) and sits against x = -9`、`the keeper can reach the tunnel front`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作**：大門 footprint 為兩個門柱（各 1.45×0.94，中心 x=±2.3）；售票亭 footprint 2.0×1.4；階梯只在兩端花槽（各 1.0×1.82）設障礙，中央可走並用 `groundHeight`。隧道用 `glbcheck.py` 量到的包圍盒（12×4.15×3、局部中心 z=-1.1）算 `x` 偏移使背面貼在 x=-9，水槽一側設障礙、前方走道留空。`Shop3DScene` 對沒有 `zone` 的有水模型也建水面（水色先用 `coral`）。
- [ ] **Step 4:** 跑全部測試；Playwright 截圖大門正面（從相機預設視角）、隧道正面；確認 `water_volume` 被抓到；確認階梯上腳沒有陷進去。
- [ ] **Step 5: Commit** `feat(plaza): main gate, ticket booth, steps and ocean tunnel`

### Task 4: 廣場擺設與訪客動線

**Files:**
- Modify: `src/scenes/shop3d/hall.ts`、`src/scenes/shop3d/visitors.ts`
- Test: `tests/scenes/hall.test.ts`、`tests/scenes/visitors.test.ts`

**Interfaces:**
- Produces: `VISIT_SPOTS`（約 24 個，不含市集；市集的停留點在 Task 4b，`SHOP_SPOT_INDEX` 仍指向最後一個）、`ENTRANCE: Point2`（改為南緣街口 (0, 20.2)）、`TIP_SPOT_INDEXES`（加入隧道前與噴泉）。

- [ ] **Step 1: 寫測試**（沿用既有「停留點在空地」測試並擴充）：`every visit spot is free and reachable from START`、`there are between 20 and 30 spots and they spread over at least four plaza areas`（以 z 與 x 分區計數）、`the entrance is free and visitors can path from it to every spot`、`the counter is still the last spot`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** 依上方區域清單擺設：每件都附 `footprint`（尺寸用已量測值：長椅 1.4×0.48、花槽 2.0×0.55、野餐桌 1.8×1.4、小噴泉 1.2×1.2、展示台 0.8×0.8、小木橋 2.4×1.0（可走過，不給 footprint）、踏石（可走過）、海報板 1.2×0.12、船錨 0.94×0.5、雨水桶 0.67×0.67、欄杆 2.02×0.09）。更新 `ENTRANCE` 與停留點。
- [ ] **Step 4:** 跑全部測試與 build；Playwright 截圖五個區域；記下三角面總數（`renderer.info.render.triangles`），超過 12 萬就回頭減量。
- [ ] **Step 5: Commit** `feat(plaza): fill the plaza, new visitor spots and entrance`

### Task 4b: 海洋市集（施工圍欄與解鎖）

**Files:**
- Modify: `src/scenes/shop3d/hall.ts`（`Placement.market?: 'open' | 'closed'`、`obstacleRects(marketOpen: boolean)`）、`src/scenes/shop3d/visitors.ts`（`visitSpots(marketOpen)`）、`src/scenes/shop3d/Shop3DScene.ts`、`src/data/economy.ts`、`src/game/economy.ts`、`src/game/shopActions.ts`、`src/storage/{types,migrate}.ts`、`src/game/{newSave,game}.ts`、`tests/helpers.ts`、`src/ui/ShopSheet.vue`（先在「裝飾」分頁放一個「市集擴建」商品；P2 起移到家具分頁）
- Test: `tests/game/market.test.ts`、`tests/scenes/hall.test.ts`、`tests/scenes/visitors.test.ts`、`tests/storage/migrate.test.ts`

**Interfaces:**
- Produces:
  - `SaveData.market: boolean`（預設 `false`；`parseSave` 只接受 `true`）
  - `export const MARKET_UNLOCK = { price: 800, stars: 3 }`（`src/data/economy.ts`）
  - `unlockMarket(save: SaveData): SaveData`（錯誤碼新增 `'market-open'` 已解鎖、`'need-stars'` 星等不足、`'poor'` 金幣不足）
  - `obstacleRects(marketOpen?: boolean): Rect[]`（預設 `false`；未解鎖時多一塊 `MARKET_AREA` 的障礙；每次回新陣列）
  - `visitSpots(marketOpen?: boolean): readonly Point2[]`（解鎖後加入市集的停留點；`SHOP_SPOT_INDEX` 仍是商店櫃台，維持在基本清單最後一個）
  - `Placement.market`：`'closed'` 的擺設（施工圍欄、木箱）只在未解鎖時顯示；`'open'` 的（攤位）只在解鎖後顯示。

- [ ] **Step 1: 寫測試**：
  - `unlockMarket spends 800 coins, sets market true and needs 3 stars`（`starsFor(save.reputation) >= 3`）
  - `unlockMarket refuses with 'need-stars' below 3 stars, 'poor' below 800 coins, 'market-open' when already open, and leaves the save unchanged`
  - `parseSave gives market false for an old save and ignores non-true values`
  - `obstacleRects(false) blocks the whole market area and obstacleRects(true) does not`
  - `no walkable spot of the base visit spots lies in the market area`、`visitSpots(true) adds at least 4 spots in the market, all free and reachable from START when open`
  - `every 'closed' placement lies on the market line and every 'open' placement lies inside MARKET_AREA`
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作**：`unlockMarket` 與存檔欄位；`hall.ts` 加施工圍欄（`prop_fence_2m` 沿 x=14.9，z -3~21 共 12 段）、木箱與後院圍欄（`closed`）；攤位（小吃推車、商品桌、貨架、遮陽、長椅、救生圈、船錨，`open`，附 `footprint`）；`Shop3DScene` 依 `game.save.market` 切換可見性，並在解鎖時以新陣列取代 `rt.obstacles`、重建訪客停留點，顯示「市集開張了」的提示。
- [ ] **Step 4:** 跑全部測試與型別檢查；Playwright 灌入 `market: false/true` 兩份存檔各截一張；把 `starsFor`、金幣調到剛好解鎖，走一次買的流程。
- [ ] **Step 5: Commit** `feat(market): ocean market behind construction fences, unlocked with 3 stars and 800 coins`

### Task 5: 陰影跟隨、README、部署（P1 收尾）

**Files:**
- Modify: `src/scenes/shop3d/Shop3DScene.ts`（陰影相機跟著 `camTarget`，貼圖 4096）、`README.md`、本計畫勾選。

- [ ] **Step 1:** 在 `Shop3DScene.frame` 內，每幀把 `sun.target` 與 `sun.position` 平移到 `camTarget`（以 1 m 為單位吸附，避免陰影閃爍）；陰影範圍 ±14。
- [ ] **Step 2:** Playwright 從三個位置截圖，確認陰影連續、廣場遠端也有陰影。
- [ ] **Step 3:** 更新 README 的「3D 展館」一節；跑 `npx vitest run`、`npx vue-tsc --noEmit`、`npm run build`。
- [ ] **Step 4: Commit** → 推到開發分支與 `main`；若部署的 `deploy-pages` 步驟失敗，用 `gh api -X POST repos/ysm2238304-hue/Fish/actions/workflows/deploy.yml/dispatches -f ref=main` 重跑。

---

# P2：家具商店與佈置模式

> **狀態：已完成（Task 6–13）。** 與原計畫的差異（買家具不另設 `no-stock-furniture` 碼、整理模式取代「選取後拖動」、地磚加了鋪磚模式與介面等）記在執行紀錄的 Ruling 行。

**家具目錄初值**（`src/data/furniture.ts`；`kind`：`floor` 自由擺、`wall` 掛點、`rug` 平面可走）

| 類別 | 家具（檔案） | 價格 | 魅力 | 佔地 w×d | 備註 |
|---|---|---|---|---|---|
| 庭園 | 小木橋 `prop_wood_bridge_small` | 300 | 3 | 無（可走） | |
| 庭園 | 小噴泉 `prop_fountain_small` | 260 | 4 | 1.2×1.2 | |
| 庭園 | 野餐桌 `prop_picnic_table` | 220 | 3 | 1.8×1.4 | 座位 4 |
| 庭園 | 矮柵欄 `prop_fence_2m` | 40 | 1 | 2.0×0.14 | |
| 庭園 | 踏石 `prop_path_stones` | 40 | 1 | 無（可走） | |
| 庭園 | 雨水桶 `prop_barrel_rain` | 60 | 1 | 0.67×0.67 | |
| 庭園 | 樹 / 灌木 / 花圃 / 花槽 | 120/70/110/90 | 3/1/2/2 | 沿用 `hall.ts` 量測 | 已放過的模型也可再買 |
| 室內 | 低書櫃 `prop_bookshelf_low` | 150 | 2 | 1.2×0.35 | |
| 室內 | 商店貨架 `shop_shelf` | 130 | 2 | 1.27×0.48 | |
| 室內 | 魚缸架 `shop_tank_stand` | 100 | 1 | 1.24×0.63 | |
| 室內 | 沙發 / 邊桌 / 立燈 / 地毯 | 180/60/80/90 | 3/1/1/1 | 沿用 `hall.ts` | 座位：沙發 2 |
| 展示 | 展示台 `prop_display_pedestal` | 120 | 2 | 0.8×0.8 | |
| 展示 | 海報板 `prop_poster_board` | 90 | 2 | 1.2×0.12 | |
| 展示 | 船錨 `prop_anchor_big` | 80 | 2 | 0.94×0.5 | |
| 展示 | 寶箱 / 礁岩 / 水晶 / 浮木 / 拍照立牌 | 110/130/140/70/160 | 2/2/3/1/3 | 沿用 `hall.ts` | |
| 地面 | 長椅 / 咖啡桌 / 咖啡椅 / 路燈 / 垃圾桶 / 路標 | 80/90/40/100/30/60 | 2/2/1/2/0/1 | 沿用 `hall.ts` | 座位：長椅 2、咖啡椅 1 |
| 牆面 | 橫幅 `deco_banner_wave` | 70 | 2 | 掛點 | 局部包圍盒 0.71×1.55，原點在頂端 |
| 牆面 | 救生圈 `deco_ring_buoy` | 60 | 2 | 掛點 | |
| 牆面 | 壁架 `deco_shelf_wall` | 80 | 1 | 掛點 | |
| 展示缸（P3） | 迷你桌缸（先用 `shop_display_tank_low`）等 4 型 | 見 P3 | 見 P3 | | |

吊飾（燈籠串、水母吊飾、三角旗）要有廊架才能掛，**這批先不賣**，等 H 批美術（廊架）到了再開。

**擺放規則（`placement.ts`，純函式）**

- 位置吸附 0.5 m；旋轉 0–3；佔地矩形依旋轉交換寬深。
- 必須完整落在 `BUILD_AREA`、不碰 `NO_BUILD`、不與任何障礙（固定擺設＋已擺放家具）相交。
- 與停留點、`START`、`ENTRANCE`、各熱點 `stand` 至少 0.8 m。
- **連通檢查：** 擺上之後，從 `START` 用 `findPath` 必須仍走得到每個停留點、每個熱點、入口；否則拒絕（`blocked`）。
- `kind: 'wall'` 只能放在 `MOUNTS` 空的掛點；`rug` 不佔障礙但同一格不重疊。

**魅力效果（`visitors.ts`，純函式，皆封頂）**

- `charmLevel(charm) = Math.min(CHARM_CAP, charm)`
- `visitorCount(charm) = VISITOR_COUNT + Math.floor(level / 15)`（最多 +4）
- `tipCooldownMs(charm) = TIP_COOLDOWN_MS * (1 - 0.4 * level / CHARM_CAP)`（最少 108 秒）
- `saleAmount(rush, charm) = (rush ? 4 : 2) + Math.floor(level / 30)`（最多 +2）

### Task 6: 家具目錄與存檔欄位

**Files:**
- Create: `src/data/furniture.ts`
- Modify: `src/storage/types.ts`、`src/storage/migrate.ts`、`src/game/newSave.ts`、`src/game/game.ts`、`tests/helpers.ts`
- Test: `tests/data/furniture.test.ts`、`tests/storage/migrate.test.ts`

**Interfaces:**
- Produces:
  - `export type FurnitureKind = 'floor' | 'rug' | 'wall'`
  - `export interface FurnitureDef { id: string; name: string; file: string; category: '庭園' | '室內' | '展示' | '地面' | '牆面'; kind: FurnitureKind; price: number; charm: number; footprint?: { w: number; d: number }; seats?: number; tank?: { capacity: number } }`
  - `export const FURNITURE: readonly FurnitureDef[]`、`export function furnitureById(id: string): FurnitureDef | undefined`
  - `export interface PlacedFurniture { uid: string; itemId: string; x: number; z: number; rot: 0 | 1 | 2 | 3; mount?: string; zone?: Zone }`
  - `SaveData.furniture: PlacedFurniture[]`、`SaveData.furnitureStock: Record<string, number>`（買了還沒擺的）
  - `export const MAX_FURNITURE = 60`

- [ ] **Step 1: 寫測試**：
  - `furniture ids are unique, prices are positive integers, charm is 0..4`
  - `every file exists under public/assets/models`（用 `fs.existsSync`）
  - `wall items have no footprint; floor items have one unless walkable`
  - `parseSave gives furniture [] and furnitureStock {} for an old save`
  - `parseSave drops placed furniture with an unknown itemId, a non-finite position, or a rot outside 0..3`
  - `parseSave keeps at most MAX_FURNITURE placed items`
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** 目錄（依上表）與 `parseFurniture` / `parseStock`（逐筆驗證、壞的丟掉）；`newSave` 與 `game.ts` 的 snapshot 複製新欄位；`sampleSave` 補欄位。
- [ ] **Step 4:** 跑全部測試與型別檢查。
- [ ] **Step 5: Commit** `feat(furniture): catalogue and save fields`

### Task 7: 買、擺、移、收（經濟層）

**Files:**
- Create: `src/game/furniture.ts`
- Modify: `src/game/economy.ts`（`EconomyErrorCode` 加 `'no-stock-furniture' | 'furniture-limit' | 'blocked' | 'bad-mount' | 'cap-in-use'`）、`src/game/shopActions.ts`、`tests/game/shopActions.test.ts`
- Test: `tests/game/furniture.test.ts`

**Interfaces:**
- Consumes: Task 6 的型別；Task 8 的 `canPlace`（以注入的函式參數傳入，避免經濟層依賴 three）。
- Produces:
  - `buyFurniture(save: SaveData, itemId: string): SaveData`（扣金幣、`furnitureStock[itemId]++`；錯誤 `not-found` `poor`）
  - `placeFurniture(save, itemId, spot: { x: number; z: number; rot: 0|1|2|3; mount?: string; zone?: Zone }, uid: string, check: PlaceCheck): SaveData`（`PlaceCheck = (save: SaveData, candidate: PlacedFurniture) => 'ok' | 'blocked' | 'bad-mount'`）
  - `moveFurniture(save, uid, spot, check): SaveData`
  - `stowFurniture(save, uid): SaveData`（放回庫存；展示缸見 P3 的 `cap-in-use`）
  - `charmOf(save: SaveData): number`（已擺放家具的魅力和，未封頂；封頂在 `charmLevel`）

- [ ] **Step 1: 寫測試**（`tests/game/furniture.test.ts`）：
  - `buyFurniture spends the price and adds one to the stock`
  - `buyFurniture refuses when coins are short and leaves the save unchanged`
  - `placeFurniture needs stock, uses one, and records uid and spot`
  - `placeFurniture refuses past MAX_FURNITURE with 'furniture-limit'`
  - `placeFurniture returns the check's refusal and changes nothing`
  - `moveFurniture changes only the spot`
  - `stowFurniture puts it back into stock`
  - `charmOf sums the charm of placed items only`
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** 以上函式，皆回傳新物件（不就地修改），失敗時拋出既有的 `EconomyError`；`shopActions.ts` 補中文訊息：「金幣不夠」「家具已滿 60 件」「這裡擺不下，會擋住路」「這個掛點不能掛這件」「這個缸還有魚在展出，先收回魚」。
- [ ] **Step 4:** 跑全部測試與型別檢查（`shopActions` 測試的 `Record<EconomyErrorCode,string>` 要補齊）。
- [ ] **Step 5: Commit** `feat(furniture): buy, place, move and stow`

### Task 8: 擺放規則與連通檢查

**Files:**
- Create: `src/scenes/shop3d/placement.ts`
- Test: `tests/scenes/placement.test.ts`

**Interfaces:**
- Consumes: `BUILD_AREA`、`NO_BUILD`、`MOUNTS`（Task 1）；`findPath`、`isFree`（`walk.ts`）；`obstacleRects`、`HOTSPOTS`、`START`（`hall.ts`）；`ENTRANCE`、`VISIT_SPOTS`（`visitors.ts`）。
- Produces:
  - `snap(p: Point2): Point2`（吸附 0.5 m）
  - `footprintRect(def: FurnitureDef, at: Point2, rot: 0|1|2|3): Rect | null`（可走過的回傳 `null`）
  - `furnitureObstacles(placed: readonly PlacedFurniture[]): Rect[]`（每次呼叫都回新陣列）
  - `canPlace(def, candidate: PlacedFurniture, placed: readonly PlacedFurniture[]): 'ok' | 'blocked' | 'bad-mount'`

- [ ] **Step 1: 寫測試**：
  - `snap rounds to the nearest 0.5 m`
  - `a quarter turn swaps width and depth in footprintRect`
  - `canPlace accepts a bench in the middle of the plaza`
  - `canPlace refuses outside BUILD_AREA, inside NO_BUILD, and overlapping a fixed prop or placed furniture`
  - `canPlace refuses within 0.8 m of a visit spot, START, ENTRANCE or a hotspot stand`
  - `canPlace refuses a row of fences that would wall off a visit spot (reachability)`（沿 `BUILD_AREA` 一整排擺滿 `fence_2m` 圍住一個停留點，最後一件被拒絕）
  - `walkable items (rug, stones, bridge) never block`
  - `a wall item is accepted only on a free mount, and refused on an occupied or unknown mount`
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作**。連通檢查：把候選加入障礙後，從 `START` 對「所有停留點＋熱點 `stand`＋`ENTRANCE`」各 `findPath`，任一為空就回 `'blocked'`；效能上每次最多 30 次尋路，格線快取以新陣列重建（每次擺放才算一次）。
- [ ] **Step 4:** 跑全部測試。
- [ ] **Step 5: Commit** `feat(furniture): placement rules with reachability check`

### Task 9: 魅力效果與座位停留點

**Files:**
- Modify: `src/scenes/shop3d/visitors.ts`、`src/scenes/shop3d/Shop3DScene.ts`（改呼叫帶魅力的版本）
- Test: `tests/scenes/visitors.test.ts`

**Interfaces:**
- Produces: `charmLevel(charm: number): number`、`visitorCount(charm: number): number`、`tipCooldownMs(charm: number): number`、`saleAmount(rush: boolean, charm?: number): number`（`charm` 預設 0，舊呼叫不變）、`seatSpots(placed: readonly PlacedFurniture[]): Point2[]`（座位家具前方 0.7 m）。

- [ ] **Step 1: 寫測試**：`charmLevel caps at CHARM_CAP`、`visitorCount is 5 at charm 0 and 9 at the cap`、`tipCooldownMs is 180000 at charm 0 and 108000 at the cap and never lower`、`saleAmount adds at most 2`、`seatSpots puts one spot in front of each seat of a bench, facing its rotation`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作**（公式見上）。`Shop3DScene` 的訪客池一開始就建到 `visitorCount(CHARM_CAP) + RUSH_EXTRA`（9+5），魅力只決定「啟用幾位」，現有的 `active` 機制已支援。
- [ ] **Step 4:** 跑全部測試與型別檢查。
- [ ] **Step 5: Commit** `feat(furniture): capped charm effects and seat spots`

### Task 10: 3D 場景渲染玩家家具與動態障礙

**Files:**
- Modify: `src/scenes/shop3d/Shop3DScene.ts`、`src/scenes/shop3d/hallLoader.ts`
- Test: `tests/scenes/shop3d.test.ts`（既有檔，加純函式級測試）

**Interfaces:**
- Consumes: `furnitureObstacles`、`seatSpots`（Task 8、9）；`loadWorld` 需能後補載入單一檔案：新增 `loadMore(T, Loader, files, urlOf, into: Map<string, THREE.Object3D>): Promise<void>`。
- Produces: `Shop3DScene` 內 `syncFurniture()`：比對 `game.save.furniture` 與場景中的物件（以 `uid` 為鍵），只增刪差異；每次變動重建 `rt.obstacles` 為**新陣列**並重建訪客停留點清單。

- [ ] **Step 1: 寫測試**（`hallLoader` 的純邏輯部分）：`instantiate places a placed-furniture object at its spot with rot * π/2`、`loadMore skips a failed file and keeps the others`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** `syncFurniture`：每秒與 `syncFish` 同節奏檢查，另外在擺放 / 收回時立即呼叫；`rt.obstacles` 改為可替換（`rt.obstacles = [...fixed, ...furnitureObstacles(placed)]`），`visitorControl.choose` 與 `walkTo` 都讀 `rt.obstacles`；舊路徑若穿過新障礙，立即重算（`findPath` 當前位置到目標）。
- [ ] **Step 4:** 用 Playwright 灌入一份含 3 件家具的存檔，截圖確認位置、旋轉、被擋住的路改道。
- [ ] **Step 5: Commit** `feat(furniture): render placed furniture and update obstacles`

### Task 11: 商店「家具」分頁與佈置模式（電腦操作）

**Files:**
- Create: `src/ui/FurnitureSheet.vue`
- Modify: `src/ui/ShopSheet.vue`（加「家具」分頁）、`src/App.vue`（「佈置」按鈕、模式狀態）、`src/scenes/shop3d/Shop3DScene.ts`（佈置模式）、`src/scenes/Scene.ts` 或現有場景介面（加 `setBuildMode(id: string | null)`；2D 場景為 no-op）
- Test: `tests/ui/`（無 UI 測試基礎建設，改測純函式）：`tests/scenes/placement.test.ts` 已涵蓋規則；這裡只加 `buildHint(result)` 的訊息對照測試。

**Interfaces:**
- Consumes: Task 7 的經濟函式、Task 8 的 `canPlace`。
- Produces: `Scene` 介面新增可選 `setBuildMode?(itemId: string | null): void`；`Shop3DScene` 佈置模式行為：
  - 滑鼠移動：地面上顯示半透明預覽，能放綠色、不能放紅色（`canPlace`）。
  - 左鍵：放置（呼叫 `placeFurniture`）；放置後庫存還有就繼續，沒有就退出。
  - `R`：旋轉 90°。`Esc`：退出。右鍵或 `Delete`：在已擺放家具上＝收回庫存。
  - 點已擺放的家具（非佈置模式）：選取後可拖動（`moveFurniture`）。
  - 牆面家具：滑鼠靠近掛點會吸附並高亮，空的掛點才可放。
  - 佈置模式中左鍵拖曳平移相機改為中鍵 / 右鍵拖曳，避免與放置衝突；結束模式還原。
  - 觸控裝置先不特別優化（以電腦為主）：點一下＝在該點放置。

- [ ] **Step 1: 寫測試**：`buildHint maps 'blocked' to 「這裡擺不下，會擋住路」 and 'bad-mount' to 「這個掛點不能掛這件」`、`every EconomyErrorCode has a message`（既有）。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** 家具分頁（分類頁籤、價格、魅力星、庫存數、「買」「去擺放」）；`App.vue` 顯示佈置模式的浮動提示（「左鍵放置・R 旋轉・右鍵收回・Esc 離開」）與「魅力 X/60」「家具 N/60」。
- [ ] **Step 4:** Playwright 全流程：給錢 → 開商店 → 買長椅 → 進佈置 → 預覽綠色 → 放置 → 重新整理後仍在 → 右鍵收回；截圖三張。
- [ ] **Step 5: Commit** `feat(furniture): furniture shop tab and build mode`

### Task 12: 地面翻新（廣場 6 m 格換地磚）

**Files:**
- Modify: `src/scenes/shop3d/plaza.ts`、`src/storage/{types,migrate}.ts`（`SaveData.ground: Record<string, Ground>`，鍵 `"x,z"`）、`src/game/furniture.ts`（`setGround(save, cell, ground)`，每格 150 金幣）、`src/scenes/shop3d/Shop3DScene.ts`
- Test: `tests/game/furniture.test.ts`、`tests/storage/migrate.test.ts`

**Interfaces:**
- Produces: `setGround(save: SaveData, cell: { x: number; z: number }, ground: Ground): SaveData`（只接受 `PLAZA_CELLS` 內的格、地面種類不同才收費）；`groundAt(save, cell): Ground`。

- [ ] **Step 1: 寫測試**：`setGround charges 150 and swaps the tile`、`setGround refuses a cell outside the plaza`、`setGround to the same ground is free and a no-op`、`parseSave drops unknown cells and grounds`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** 場景把該格的地磚物件換成新種類的 clone（同位置，不疊加，避免 z-fighting）。
- [ ] **Step 4:** 跑全部測試；Playwright 換一格草地截圖。
- [ ] **Step 5: Commit** `feat(plaza): re-tile plaza cells with coins`

### Task 13: P2 收尾

- [ ] **Step 1:** README 新增「家具商店與佈置」；本計畫 P2 勾選。
- [ ] **Step 2:** `npx vitest run`、`npx vue-tsc --noEmit`、`npm run build`。
- [ ] **Step 3:** 推到開發分支與 `main`，確認部署成功（失敗用 workflow_dispatch 重跑）。
- [ ] **Step 4: Commit** `docs: plaza and furniture shop`

---

# P3：展示缸模組（提高展出上限）

**規則**

- `displayCap(save, zone) = DISPLAY_CAP[zone] + 該區已擺放的展示缸容量總和`（缸要「擺出來」才算）。
- 展示缸是家具的一種（`FurnitureDef.tank`），擺放時由玩家選擇它屬於哪一區（`PlacedFurniture.zone`），水色與魚種跟著區走。
- 初值（一型一個模型，水色由程式依區上色）：

| 型號 | 容量 | 價格 | 魅力 | 美術 |
|---|---|---|---|---|
| 迷你桌缸 | +1 | 200 | 2 | 先用 `shop_display_tank_low.glb`（`water_volume` 1.08×0.29×0.34），G 批到了再換 |
| 圓柱立缸 | +2 | 450 | 3 | G 批 |
| 中島圓缸 | +3 | 800 | 4 | G 批 |
| 長型牆缸 | +4 | 1200 | 5 | G 批 |

- 全部展示缸最多 `MAX_TANK_MODULES = 8` 個。
- 海底隧道：P1 先只當景（有水、沒有魚）；P3 把它當成固定的第 9 個槽位，容量 +4，在家具商店以「海底隧道擴建」一次性購買（1500 金幣，需口碑 ★4），購買後隧道的魚為玩家擺放時選的區（購買時選區）。

### Task 14: 展出上限變成動態

**Files:**
- Modify: `src/data/economy.ts`（`DISPLAY_CAP` 改名 `BASE_DISPLAY_CAP`，新增 `displayCap`）、`src/game/economy.ts`（`setDisplayed`、`buyFish` 用 `displayCap`）、`src/game/furniture.ts`（`stowFurniture` 檢查 `cap-in-use`）、`src/ui/*`（所有顯示「展出 n/m」的地方）
- Test: `tests/game/display.test.ts`、`tests/game/furniture.test.ts`

**Interfaces:**
- Produces: `displayCap(save: SaveData, zone: Zone): number`；`tankSlots(save): { uid: string | 'tunnel'; zone: Zone; capacity: number }[]`。

- [ ] **Step 1: 寫測試**：
  - `displayCap equals the base cap when no tank is placed`
  - `a placed mini tank on freshwater adds 1 to freshwater only`
  - `a tank in stock but not placed adds nothing`
  - `setDisplayed refuses past the raised cap and accepts up to it`
  - `stowFurniture refuses to take a tank away when shown fish would exceed the lowered cap (cap-in-use)`
  - `placing more than MAX_TANK_MODULES tanks is refused`
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作**；舊呼叫 `DISPLAY_CAP[zone]` 全部換成 `displayCap(save, zone)`（用 `grep` 找齊）。
- [ ] **Step 4:** 跑全部測試與型別檢查。
- [ ] **Step 5: Commit** `feat(tanks): display cap grows with placed tank modules`

### Task 15: 3D 魚依缸分配

**Files:**
- Modify: `src/scenes/shop3d/Shop3DScene.ts`（`rt.swarms` 改為依槽位）、`src/scenes/shop3d/hall.ts`
- Test: `tests/scenes/shop3d.test.ts`

**Interfaces:**
- Produces: `distributeFish(files: string[], slots: { id: string; capacity: number }[]): Map<string, string[]>`（純函式；依容量比例分配、每缸不超過容量、順序穩定）。

- [ ] **Step 1: 寫測試**：`distributeFish gives each slot at most its capacity`、`distributes in proportion to capacity and keeps the order stable between calls`、`returns every fish when the total capacity is enough, and drops none silently`、`an empty slot list returns an empty map`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作** `distributeFish`；場景為每個固定魚缸房與每個已擺放的展示缸建立 `FishSwarm`（沿用 `buildTankWater`、`Bubbles`，水體取自模型的 `water_volume*`），`syncFish` 依 `tankSlots` 與 `distributeFish` 分派；缸被收回時釋放對應的水面與魚群（`dispose`）。
- [ ] **Step 4:** Playwright：給 3 隻淡水魚展出、擺一個迷你缸到淡水區，確認魚分到兩個缸。
- [ ] **Step 5: Commit** `feat(tanks): distribute shown fish over tank modules`

### Task 16: 缸型美術提示詞與接線（美術到了再做）

**Files:**
- Modify: `docs/art-prompts/ALL-TO-ADD.md`（新增 G 批四型缸；H 批：波紋石磚、淺水池、廊架）、`src/data/furniture.ts`

- [ ] **Step 1:** 在 `ALL-TO-ADD.md` 加 G、H 批（只寫作圖方向：尺寸、原點、`water_volume` 節點名與位置、平塗色、面數上限），並更新第六節交付清單。
- [ ] **Step 2:** 使用者交付後，用 `glbcheck.py` 驗證尺寸與 `water_volume`，把 `FURNITURE` 內四型缸的 `file` 與 `footprint` 換成新檔，迷你桌缸保留。
- [ ] **Step 3:** 跑全部測試，Playwright 各型截圖。
- [ ] **Step 4: Commit** `feat(tanks): tank module models`

### Task 17: 海底隧道擴建與 P3 收尾

**Files:**
- Modify: `src/data/furniture.ts`（`TUNNEL = { price: 1500, stars: 4, capacity: 4 }`）、`src/game/furniture.ts`（`buyTunnel(save, zone)`）、`src/storage/*`（`tunnel?: Zone | null`）、場景與 UI、README

- [ ] **Step 1: 寫測試**：`buyTunnel needs 4 stars and 1500 coins`、`buyTunnel can only be bought once`、`tankSlots includes the tunnel with capacity 4 after purchase`、`parseSave keeps tunnel only when it is a known zone`。
- [ ] **Step 2:** 跑測試確認失敗。
- [ ] **Step 3: 實作**；未購買時，隧道前的告示牌熱點說「海底隧道・口碑 ★4 開放」。
- [ ] **Step 4:** 全部測試、build、Playwright 截圖；README 更新；推到開發分支與 `main`。
- [ ] **Step 5: Commit** `feat(tanks): ocean tunnel expansion`

---

## Self-Review

- **Spec coverage：** 電腦版為主 → Task 11 的滑鼠＋鍵盤操作、不特別做觸控；廣場重構 → P1 Task 1–5；四項決定 → 缸是容量模組（P3）、地面自由＋牆面掛點（Task 8）、魅力小幅封頂（Task 9）、附贈擺設保留固定、新買的可搬（`PLACEMENTS` 不動，玩家家具另存 `furniture`，Task 6、10）。
- **Step scan：** 每個步驟都有明確的檔案、簽名或測試名；公式與常數只寫一次。
- **Type consistency：** `PlacedFurniture`、`FurnitureDef`、`canPlace`、`displayCap`、`tankSlots`、`distributeFish` 在各 Task 的名稱與簽名一致；`DISPLAY_CAP` 改名 `BASE_DISPLAY_CAP` 的所有呼叫端在 Task 14 一併換掉。
- **Review Focus：** 六項皆有對應測試（堵死→Task 8、壞存檔→Task 6、上限與錯誤碼→Task 7、魅力封頂→Task 9、`cap-in-use`→Task 14、模型載入失敗→Task 10）。
- **已知取捨：** 吊飾三件等廊架美術；展示缸不依星等解鎖（只有隧道需 ★4）；廣場一開始就全開，不做分區解鎖；手機觸控不特別優化。
