# 全部要添加的內容總清單

> 用途：一份檔看完「還缺什麼」。勾選 `[x]` = 已交付並放進遊戲；`[ ]` = 還沒做。
> 3D 模組的共通規格在 `hall-modules.md` 第二節（每次先貼）。E 批提示詞全文在 `furniture-modules.md`，可直接貼的版本在對話裡；F 批的簡短提示詞在本檔第三節。
> 更新日期：2026-12-04。優先順序：**E1 → E2 → F1 牆面 → F2 戶外 → 其餘**。

## 一、已完成（參考）

- [x] 展館骨架：大廳地磚、牆、門牆、矮牆、舷窗牆、欄杆、樓梯（`kit_*`）
- [x] 三個展間：珊瑚、森林（淡水）、水母（深海）（`hall_coral` / `hall_forest` / `hall_jellyfish`）
- [x] 商店與道具：櫃台、貨架、魚缸架、收銀機、商品桌、展示缸、箱子、植物、遮陽棚
- [x] 大廳道具：長椅、蕨類、告示牌
- [x] 人物立繪：8 位館長、小企鵝、5 位常客、4 位訪客
- [x] 功能：訪客表情與打賞、目標列、氣泡、水光、天空背景

## 二、E 批：家具與道具（提示詞全文：`furniture-modules.md`）

| 狀態 | 批 | 檔名 | 大小（寬×深×高 m） | 面數上限 | 用途 |
|---|---|---|---|---|---|
| [ ] | E1 | `prop_planter_long` | 2.0×0.55×0.7 | 1500 | 長花槽，排成走道邊界 |
| [ ] | E1 | `prop_whale_fountain` | 1.8×1.4×1.5 | 3000 | 大廳中央地標，噴水池 |
| [ ] | E1 | `prop_snack_cart` | 1.4×0.8×1.7 | 2500 | 小吃推車，訪客停留點 |
| [ ] | E1 | `prop_photo_board` | 1.3×0.5×1.9 | 1500 | 拍照立牌，訪客停留點 |
| [ ] | E1 | `prop_rug_round` | 直徑 3.0×高 0.03 | 800 | 大廳圓地毯 |
| [ ] | E2 | `prop_cafe_table` | 0.9×0.9×0.8 | 1200 | 咖啡圓桌（含陽傘） |
| [ ] | E2 | `prop_cafe_chair` | 0.45×0.45×0.85 | 800 | 小椅 |
| [ ] | E2 | `prop_floor_lamp` | 0.4×0.4×2.2 | 1000 | 立燈 |
| [ ] | E2 | `prop_trash_bin` | 0.45×0.45×0.7 | 600 | 垃圾桶 |
| [ ] | E2 | `prop_poster_board` | 1.2×0.12×1.8 | 1000 | 立式海報板（魚剪影） |
| [ ] | E3 | `prop_step_stool` | 0.6×0.45×0.35 | 600 | 展缸旁踏台 |
| [ ] | E3 | `prop_feed_bucket` | 0.45×0.45×0.5 | 700 | 飼料桶 |
| [ ] | E3 | `prop_net_stand` | 0.6×0.5×1.6 | 1000 | 魚網架 |
| [ ] | E3 | `prop_fence_2m` | 2.0×0.12×0.9 | 800 | 矮柵欄 |
| [ ] | E3 | `prop_flower_bed` | 2.4×1.2×0.5 | 2000 | 花圃 |
| [ ] | E3 | `prop_barrel_rain` | 0.7×0.7×0.9 | 800 | 雨水桶 |
| [ ] | E4 | `prop_sofa_two` | 1.6×0.8×0.8 | 1800 | 兩人沙發 |
| [ ] | E4 | `prop_side_table` | 0.5×0.5×0.55 | 600 | 邊桌＋多肉 |
| [ ] | E4 | `prop_bookshelf_low` | 1.2×0.35×1.0 | 1500 | 低書櫃 |
| [ ] | E4 | `prop_display_pedestal` | 0.8×0.8×1.0 | 1000 | 展示台＋珊瑚 |

## 三、F 批：牆面、天花板、戶外、地面、展間專屬（還沒寫完整提示詞）

原點一律在底部中央（牆掛件的原點在**背面中心**，背面貼牆，+Z 朝外）。顏色用共通規格色盤，道具可加奶油黃 `#F7E7A9`、薄荷 `#BFE8D2`、蜜桃 `#F9C9B6`。

### F1 牆面裝飾（牆現在是光的，最便宜的熱鬧來源）

| 狀態 | 檔名 | 大小 | 面數 | 簡短提示詞 |
|---|---|---|---|---|
| [ ] | `deco_frame_fish` | 0.9×0.06×0.7 | 800 | Wood-framed picture on a wall: a flat pastel painting of abstract overlapping fish silhouettes, no text. |
| [ ] | `deco_frame_small_set` | 1.4×0.05×0.5 | 1200 | A row of three small different-sized frames (shell, starfish, seahorse shapes as flat relief). |
| [ ] | `deco_wall_lamp` | 0.3×0.25×0.35 | 600 | A wall sconce with a wood bracket and an opaque butter-yellow rounded shade. |
| [ ] | `deco_banner_wave` | 0.7×0.05×1.6 | 1000 | A hanging cloth banner on a wood rod with wave stripes in navy, aqua and cream, no text. |
| [ ] | `deco_ring_buoy` | 0.7×0.12×0.7 | 900 | A life ring buoy in coral pink and white sections hung on the wall with a small hook. |
| [ ] | `deco_shelf_wall` | 1.2×0.25×0.25 | 1000 | A floating wall shelf with a few seashells, a tiny opaque jar of sand and a small plant. |

### F2 戶外與庭院（商店外與展館旁的空地）

| 狀態 | 檔名 | 大小 | 面數 | 簡短提示詞 |
|---|---|---|---|---|
| [ ] | `prop_tree_round` | 2.0×2.0×3.2 | 2500 | A chunky round-crowned tree with a short wood trunk, leaf green and leaf dark foliage clumps, in a small round dirt bed. |
| [ ] | `prop_bush_round` | 1.0×1.0×0.8 | 1000 | A round bush with a few pink flowers. |
| [ ] | `prop_lamp_post` | 0.4×0.4×3.0 | 1200 | A garden lamp post with a navy post and a rounded opaque butter-yellow lantern. |
| [ ] | `prop_path_stones` | 2.0×0.8×0.05 | 1000 | A set of flat round stepping stones in rock warm and rock gray with moss green edges. |
| [ ] | `prop_fountain_small` | 1.2×1.2×1.0 | 2000 | A round two-tier pastel fountain with a solid light-aqua stylized water shape, no real water. |
| [ ] | `prop_picnic_table` | 1.8×1.4×0.8 | 1500 | A wooden picnic table with two attached benches, pale-pink tabletop. |
| [ ] | `prop_signpost_arrows` | 0.7×0.2×2.0 | 1200 | A wood post with three arrow boards pointing different ways, each with a small raised fish, coral and jellyfish emblem (no text). |

### F3 天花板與吊飾（房間沒有天花板，用掛飾從上方垂下，位置我再處理）

| 狀態 | 檔名 | 大小 | 面數 | 簡短提示詞 |
|---|---|---|---|---|
| [ ] | `deco_lantern_string` | 4.0×0.1×0.5 | 1500 | A drooping string of 9 round paper lanterns in pastel colors, origin at one end of the string, hung from a thin cord. |
| [ ] | `deco_jelly_mobile` | 1.2×1.2×1.6 | 2500 | A hanging mobile of five opaque pastel jellyfish shapes with ribbon tentacles on a ring. |
| [ ] | `deco_pennant_flags` | 4.0×0.05×0.6 | 1200 | A string of triangular pennant flags in navy, aqua, cream, coral and mint, no text. |

### F4 地面變化

| 狀態 | 檔名 | 大小 | 面數 | 簡短提示詞 |
|---|---|---|---|---|
| [ ] | `kit_floor_wood_6m` | 6×6×0.2 | 1500 | A 6 m wooden plank floor tile in wood and wood light, same grid rule as `kit_floor_lobby` (top surface at y=0). |
| [ ] | `kit_floor_grass_6m` | 6×6×0.2 | 1500 | A 6 m grass lawn tile with a few small daisy flats, same grid rule. |
| [ ] | `kit_path_curve` | 6×6×0.2 | 2000 | A 6 m tile with a curved sand-colored path through grass, same grid rule. |

### F5 展間專屬擺設（讓每個展間有自己的主題）

| 狀態 | 檔名 | 大小 | 面數 | 簡短提示詞 |
|---|---|---|---|---|
| [ ] | `prop_reef_rocks_dry` | 1.4×1.0×0.9 | 1800 | A dry decorative reef rock cluster in rock warm with a few opaque coral branches in coral pink (for beside the coral room). |
| [ ] | `prop_driftwood_log` | 1.6×0.5×0.6 | 1200 | A big driftwood log with a couple of small leaf-green sprouts (beside the forest room). |
| [ ] | `prop_wood_bridge_small` | 2.4×1.0×0.6 | 1500 | A small arched wooden footbridge with simple rails (decorative, forest room entrance). |
| [ ] | `prop_glow_crystals` | 1.0×0.8×0.9 | 1500 | A cluster of opaque pastel blue and violet crystals standing in a rock base (beside the jellyfish room; no light is simulated). |
| [ ] | `prop_anchor_big` | 0.9×0.5×1.4 | 1500 | A large navy anchor leaning on a coiled rope on a wood pedestal. |
| [ ] | `prop_treasure_chest` | 0.8×0.5×0.5 | 1200 | A cute wooden treasure chest, lid slightly open, with butter-yellow coins as flat discs (no text). |

## 四、已有檔但還沒放進遊戲

- [ ] `hall_entrance.glb` 入口
- [ ] `hall_ocean_tunnel.glb` 海底隧道

要放就得重排展館（鏡頭朝北，入口與隧道要換位置）。**需要你先同意**，我會先畫配置圖給你看，不會直接動。

## 五、非 3D 模組的項目

人物與畫面：
- [ ] 更多訪客立繪（建議再 6～8 位：小孩、情侶、上班族、攝影師、老先生、導覽員…）
- [ ] 人物走路圖（每人 `<key>_walk_1.webp`、`<key>_walk_2.webp`，選配）
- [ ] 館長換裝（每套一張立繪；目前沒有，需要先決定做幾套）
- [ ] 訪客表情圖示更多種（目前用泡泡等少量）

聲音（目前完全沒有）：
- [ ] 環境音（水聲、人聲小）
- [ ] 點擊、收幣、買東西、領目標的音效
- [ ] 背景音樂（療癒風，可開關）

遊戲內容：
- [ ] 網子工具（用途待定：撈魚轉缸？抓寄生蟲？）
- [ ] 秘方飼料與熟客訂單（內容待定）
- [ ] 3D 的魚（現在是 2D 魚圖在水裡游）
- [ ] 雲端與雙人（Firebase，需要你的 web 設定）
- [ ] 真機效能測試（手機實測）

## 六、使用方式

1. 每次一批，先從**第二節 E1** 開始，接著 E2、F1、F2。
2. 交付後請連同 manifest 一起傳給我；我檢查、放進 `PLACEMENTS`、加碰撞與訪客停留點、截圖給你看。
3. 每件放進遊戲後，我把這份檔案的 `[ ]` 改成 `[x]`。
