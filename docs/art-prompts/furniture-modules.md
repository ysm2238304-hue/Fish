# 家具與道具模組提示詞（E 批：讓展館有生活感）

> **已併入 `ALL-TO-ADD.md`（2026-12-04）：之後請看那份。** 本檔保留作紀錄。

> 為什麼要這份：新玩家看展館覺得「空」，原因之一是**大廳、商店前的空地、水族缸之間沒有東西**。目前只有 4 種擺設（長椅、蕨類、告示牌、箱子）。每多一種道具，就多一個訪客可以停留的點、多一個畫面上的焦點。

## 一、怎麼用

1. 跟 `hall-modules.md` 一樣：**每次對話先貼該檔「二、共通規格」**（單位公尺、Y 朝上、+Z 為正面、原點在底部中央、固定色盤、不要玻璃／水／人／文字），再貼本檔的提示詞。道具的原點是**底部中央**，不是地板格中心。
2. **一批 4～6 件**，做完請 Gemini 給清單檔（manifest JSON，格式同前），連 `.glb` 一起傳給我。我檢查後放進 `src/scenes/shop3d/hall.ts` 的 `PLACEMENTS`，**擺放位置、碰撞範圍、訪客停留點都由我處理**，你只要交模型。
3. 檔名請照下表，我的程式靠檔名找檔。尺寸差一點沒關係，我在程式裡縮放。
4. 色盤用共通規格那組；可以用的**新增色**：奶油黃 `#F7E7A9`、薄荷 `#BFE8D2`、蜜桃 `#F9C9B6`（只限道具，不要用在牆）。

## 二、清單（依效果排序，先做 E1）

| 批 | 檔名 | 大小（公尺）寬×深×高 | 面數上限 | 擺在哪、為什麼 |
|---|---|---|---|---|
| E1 | `prop_planter_long` | 2.0 × 0.55 × 0.7 | 1500 | 長型花槽（木框＋蕨類與小花），可排成一列，當走道的邊界 |
| E1 | `prop_whale_fountain` | 1.8 × 1.4 × 1.5 | 3000 | 大廳中央地標：粉藍色鯨魚雕像噴水池（水柱用實心造型，不要真水） |
| E1 | `prop_snack_cart` | 1.4 × 0.8 × 1.7 | 2500 | 小吃推車（遮陽傘、冰淇淋與飲料造型，無文字），訪客停留點 |
| E1 | `prop_photo_board` | 1.3 × 0.5 × 1.9 | 1500 | 拍照立牌：木框站架＋可愛魚形板，臉部位置是**開口**（訪客會站在旁邊） |
| E1 | `prop_rug_round` | 直徑 3.0 × 高 0.03 | 800 | 大廳圓形地毯（淺藍＋奶油黃同心圓），蓋在地磚上 |
| E2 | `prop_cafe_table` | 0.9 × 0.9 × 0.8 | 1200 | 圓桌（配遮陽傘），商店前空地擺成小咖啡區 |
| E2 | `prop_cafe_chair` | 0.45 × 0.45 × 0.85 | 800 | 搭配圓桌的小椅，可以用 2～3 張 |
| E2 | `prop_floor_lamp` | 0.4 × 0.4 × 2.2 | 1000 | 立燈（燈罩是不透明的奶油色，沒有真的發光） |
| E2 | `prop_trash_bin` | 0.45 × 0.45 × 0.7 | 600 | 圓桶垃圾桶（薄荷色，魚形圖樣用幾何突起，不要文字） |
| E2 | `prop_poster_board` | 1.2 × 0.12 × 1.8 | 1000 | 立式海報板，海報上是**抽象魚剪影色塊**，不要文字 |
| E3 | `prop_step_stool` | 0.6 × 0.45 × 0.35 | 600 | 展缸旁的小踏台，給小孩看魚 |
| E3 | `prop_feed_bucket` | 0.45 × 0.45 × 0.5 | 700 | 木桶裝飼料（放在展缸旁，表示有人餵魚） |
| E3 | `prop_net_stand` | 0.6 × 0.5 × 1.6 | 1000 | 魚網架：木架上掛兩支漁網，放在展缸邊 |
| E3 | `prop_fence_2m` | 2.0 × 0.12 × 0.9 | 800 | 木矮柵欄，圍商店前空地或花圃 |
| E3 | `prop_flower_bed` | 2.4 × 1.2 × 0.5 | 2000 | 磚框花圃，種多種不透明小花（粉、黃、白） |
| E3 | `prop_barrel_rain` | 0.7 × 0.7 × 0.9 | 800 | 雨水桶＋小水草，放在商店外 |
| E4 | `prop_sofa_two` | 1.6 × 0.8 × 0.8 | 1800 | 兩人座沙發（水藍色），放在商店內或大廳角落 |
| E4 | `prop_side_table` | 0.5 × 0.5 × 0.55 | 600 | 邊桌＋一盆小多肉 |
| E4 | `prop_bookshelf_low` | 1.2 × 0.35 × 1.0 | 1500 | 低矮書櫃（書脊色塊，無字），放在牆邊 |
| E4 | `prop_display_pedestal` | 0.8 × 0.8 × 1.0 | 1000 | 展示台，上面放一顆**不透明**珊瑚或貝殼造型 |

## 三、提示詞（每件貼一段；先貼共通規格）

```
Make these props as separate .glb files. Cute pastel aquarium-lobby style, chunky rounded forms, flat colors from the palette (plus butter yellow #F7E7A9, mint #BFE8D2, peach #F9C9B6 for props only). Each piece has its origin at the bottom center, +Z front, and carries a single root node named like the file. No text, no logos, no glass, no water, no people. Stay under the triangle budget in parentheses.

1. prop_planter_long (1500 tris): a long low planter 2.0 x 0.55 x 0.7 m: wood-dark frame with wood-light slats on the +Z and +X sides, soil top, and a lush row of 5 fern and leafy plants with a few pink and yellow round flowers rising to 0.7 m.
2. prop_whale_fountain (3000 tris): a round pale-blue basin 1.8 m wide and 0.45 m high with a white rim, and on a central rock a chubby pastel-blue whale statue tilted upward, a solid light-aqua water spout shape (opaque, stylized, not real water) curling from its blowhole up to 1.5 m, two tiny black dot eyes.
3. prop_snack_cart (2500 tris): a two-wheeled wooden snack cart 1.4 x 0.8 m: cream box body with a teal-and-white striped awning umbrella on a pole reaching 1.7 m, a pink counter on top with three ice cream cones in pastel colors and two round paper cups, wooden handles at the back.
4. prop_photo_board (1500 tris): a standing photo board 1.3 m wide and 1.9 m high on two wooden feet: a flat painted board of a cute smiling pastel fish shape (decorative surface in coral pink and aqua) with an OPEN oval hole at head height for a face (cut through the board), light-wood frame, thickness 0.1 m.
5. prop_rug_round (800 tris): a flat round rug 3.0 m across and 0.03 m high with concentric rings of light aqua, cream, and a thin navy outer ring, soft rounded edge.
6. prop_cafe_table (1200 tris): a round table 0.9 m wide, 0.8 m high, light-wood top, a single stout white pedestal base, and a small mint parasol on a pole rising to 2.0 m through the center (parasol is opaque).
7. prop_cafe_chair (800 tris): a small round-backed chair 0.45 m wide with wood legs and a pale-pink cushion, seat height 0.45 m, back top at 0.85 m.
8. prop_floor_lamp (1000 tris): a floor lamp: round wood-dark base, a slim pole, a big rounded cone shade in opaque butter yellow, total height 2.2 m.
9. prop_trash_bin (600 tris): a round bin 0.45 m wide and 0.7 m high in mint color with a lid with a small slot, two white wave stripes made as raised geometry.
10. prop_poster_board (1000 tris): a freestanding board 1.2 x 1.8 m on two wooden legs, with a navy-blue panel showing abstract overlapping fish silhouettes in aqua, coral pink and cream as raised flat shapes (no text), a wooden frame.
11. prop_step_stool (600 tris): a small two-step wooden stool 0.6 x 0.45 m, 0.35 m high, rounded edges, with a pale-pink top.
12. prop_feed_bucket (700 tris): a wooden bucket 0.45 m wide and 0.5 m high with metal-gray hoops, a rope handle and a scoop sticking out; the contents are a mound of tiny tan pellets.
13. prop_net_stand (1000 tris): a wooden rack 0.6 m wide and 1.6 m high with two fish nets (round teal loops with a lightly checked net surface as a flat disc, wood poles) leaning in it.
14. prop_fence_2m (800 tris): a low picket fence section 2.0 m long and 0.9 m high, white pickets with rounded tops on a wood rail, one end post higher than the pickets.
15. prop_flower_bed (2000 tris): a brick-style rim flower bed 2.4 x 1.2 m and 0.5 m high (rim in rock warm color), filled with dozens of low round flowers in pink, butter yellow and white over leaf-green foliage.
16. prop_barrel_rain (800 tris): a wooden barrel 0.7 m wide and 0.9 m high with metal-gray hoops, and tufts of green water plants coming out of the top.
17. prop_sofa_two (1800 tris): a chunky two-seat sofa 1.6 x 0.8 m in light aqua with two cream cushions, short wooden legs, rounded arms.
18. prop_side_table (600 tris): a round side table 0.5 m wide, 0.55 m high with wood legs, holding a small potted succulent (rosette) in a pale-pink pot.
19. prop_bookshelf_low (1500 tris): a low wooden bookshelf 1.2 x 0.35 m, 1.0 m high, three shelves, filled with chunky book spines as colored blocks (no text) and one small plush fish on top.
20. prop_display_pedestal (1000 tris): a round white pedestal 0.8 m wide and 1.0 m high with a thin teal band, and on top an opaque stylized coral branch and two shells.
```

## 四、我會怎麼驗收與使用

- 尺寸、原點、面數、材質檢查同 `hall-modules.md` 第七節。
- 通過後我會：放進 `PLACEMENTS`（含碰撞範圍，館長與訪客會繞路）、把「小吃推車、拍照立牌、鯨魚噴水池、咖啡桌」等加進訪客停留點（`VISIT_SPOTS`），並各自加上訪客的動作與表情泡泡。
- 數量建議：大廳與商店前空地**共約 12～16 件**就會明顯熱鬧；不用全做，**E1＋E2 十件**就是很大的差別。
