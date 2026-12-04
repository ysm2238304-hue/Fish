# 廣場地磚 & 吊飾／造景模型掛接更新包

## 套用方式（二選一）
1. **直接覆蓋**：將本壓縮包內的 `src/` 與 `tests/` 解壓覆蓋到專案根目錄，執行 `npm test && npm run build` 驗證後即可 `git push`。
2. **使用 Git Patch**：在專案根目錄執行 `git apply plaza_furniture_wireup.patch`。

## 異動清單
- `src/scenes/shop3d/plaza.ts`：新增 4 款可重鋪地磚（`plaza`、`whale`、`pool`、`path`）對應 `kit_floor_plaza_6m.glb`、`kit_floor_plaza_whale_6m.glb`、`kit_floor_pool_6m.glb`、`kit_path_curve.glb`。
- `src/ui/BuildBar.vue`：於 `TILE_NAMES` 補齊 4 款新地磚的中文按鈕名稱（廣場石磚、鯨魚磚、淺水池磚、花園步道）。
- `src/data/furniture.ts`：新增 11 款可購買擺放物件（4 款西牆吊飾：`deco_frame_small_set`、`deco_jelly_mobile`、`deco_lantern_string`、`deco_pennant_flags`；7 款廣場與室內家具：`prop_pergola_6m`、`prop_parasol_cafe`、`prop_bollard_rope`、`kit_railing_corner`、`kit_wall_low_3m`、`kit_wall_low_corner`、`shop_lamp`）。
- `tests/scenes/plaza.test.ts` & `tests/data/furniture.test.ts`：同步更新 9 款地磚與 11 款新家具的單元測試。

## 保留未掛入商店的 4 個建築原型件
以下 4 個 `.glb` 屬於 3m 高展館結構／獨立微縮場景，不適合當廣場自由擺設家具，故維持原樣保留在 `public/assets/models/`：
- `hall_entrance.glb`（舊版展館入口模組，已由 `gate_aquarium_main.glb` 取代）
- `kit_wall_door.glb`、`kit_wall_porthole.glb`（3m 高建築牆體件）
- `shop_room_diorama.glb`（獨立微縮室內場景箱）
