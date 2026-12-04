# 風格離群清單（自動產生）

執行 `npm run audit:style` 重新產生。檢查 127 個模型，**9 個**用了不在共用色票（`src/data/palette.ts`）的材質名。
材質名不在色票不一定代表顏色不搭，但這些是最可能「像另一套」的模型；要重做時看 `docs/art-prompts/style-guide.md`。

| 模型 | 色票外的材質 | 用在哪 |
|---|---|---|
| `prop_glow_crystals.glb` | `pastel_violet` | 展館擺設、家具商店 |
| `shop_awning.glb` | `wood_frame`、`wood_sign`、`awning_blue`、`awning_white`、`metal_ring` | （沒用到） |
| `shop_counter.glb` | `wood_main`、`wood_slat`、`pink_top`、`pink_trim`、`fish_recess`、`fish_rim` | 展館擺設 |
| `shop_crates.glb` | `wood_mid`、`rope` | 展館擺設 |
| `shop_lamp.glb` | `wood_canopy`、`cord_dark`、`brass_cap`、`bulb_glow`、`bulb_core`、`glass_bowl`、`glass_rim` | （沒用到） |
| `shop_plant.glb` | `pot_cream`、`pot_band`、`soil`、`pebble`、`stem`、`leaf_1`、`leaf_2`、`leaf_3` | 展館擺設 |
| `shop_room_diorama.glb` | `plank_1`、`plank_2`、`plank_3`、`slab_base`、`slab_edge`、`wall_cream`、`wainscot_wood`、`wainscot_slat`、`trim_wood`、`porthole_frame`、`porthole_rim`、`door_wood`、`door_trim` | 展館擺設 |
| `shop_shelf.glb` | `blue_frame`、`blue_dark`、`blue_back`、`wood_shelf`、`wood_trim`、`fish_gold` | 展館擺設、家具商店 |
| `shop_tank_stand.glb` | `mint_main`、`mint_dark`、`mint_door`、`wood_top`、`knob_gold` | 家具商店 |
