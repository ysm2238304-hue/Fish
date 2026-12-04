# 水族館展館模組提示詞（給 Gemini 寫程式組 GLB）

對照概念圖：整座水族館由「地板、牆、展間、道具」拼成，商店只是其中一間。這份提示詞用你已經在用的做法（Gemini 用 Python 直接寫 glTF），不用 Meshy。人物不在這份裡，人物走 2.5D 的 2D 立繪。

## 一、怎麼用

1. 每次對話都**附上概念圖**（水族館全景那張），並先貼「二、共通規格」，再貼要做的那一批模組的提示詞。
2. 一次做一批（第三節的 A、B、C 批），做完請 Gemini 一併給**清單檔（manifest JSON）**，跟你第一批給我的格式一樣。
3. 把 `.glb` 和清單檔傳給我，我會檢查尺寸、原點、面數、材質、是否朝向正確，通過才放進遊戲。有偏差小的我在程式裡縮放，不用重做。
4. 建議順序：**A 批（地板與牆）→ 先做一間珊瑚展間驗證可以拼起來 → B 批（商店補件）→ C 批（其餘展間）**。不要一次全做，萬一規格有問題會整批重來。

## 二、共通規格（每次先貼這段）

```
You are generating game-ready 3D assets as .glb files by writing the glTF directly from a Python script (pygltflib / trimesh / numpy; no Blender). The attached concept image shows the target look: a cute, cozy, pastel aquarium building with soft rounded forms, thick white walls with a blue stripe, warm wooden trim, flat colors. Match that style. Build ONLY the pieces I list in this message.

HARD RULES for every file:
- Units are meters. Y is up. +Z is the FRONT of the piece. The game camera looks from the front-right and above (about 35 degrees), so put detail on the +Z and +X faces.
- Origin: the footprint is centered at x=0, z=0, and the TOP surface of the floor is y=0 (a floor slab may extend below y=0, down to -0.2). Props and furniture have their origin at the bottom center of the object.
- One root node named exactly like the file (e.g. "hall_coral"); every logical part is a separate named child node (e.g. "wall_main", "trim_wood", "band_blue", "tank_frame").
- Flat colors only: no textures, no vertex colors. PBR metallicFactor 0, roughnessFactor between 0.85 and 1.0. One material per color with a descriptive name. doubleSided = false. Normals point outward.
- Use only this palette (approximate sRGB hex): wall white #F5F8FB, navy #1F4E8C, mid blue #3B7DBF, light aqua #BFE3F2, wood #D8A872, wood light #EAC99A, wood dark #B07D4F, tile beige #EFE2CC, tile beige alt #E6D6BC, leaf green #6DBF7A, leaf dark #3F9A62, coral pink #F2A7A0, teal trim #4FD1C5, rock gray #9AA5AD, rock warm #B8A89A, pale pink #F8D6D8, sand #F1E3BF.
- NO glass, NO water, NO fish, NO people, NO text or logos. Wherever a tank or pool belongs, leave the glass area completely open and empty. Instead, add a mesh-less (empty) child node named "water_volume" (or "water_volume_1", "water_volume_2" ... when there are several) whose translation and scale describe the box of water, and also write the box's min and max into the manifest.
- Triangle budget per file is given with each piece. Do not exceed it. Round corners with a few bevel segments, not hundreds.
- Self-check before you answer: reload each file you wrote, print its size, min, max and triangle count, and fix anything that does not match the spec.

OUTPUT: one .glb per piece, named exactly as given, plus one manifest JSON listing for each file: file, vertices, triangles, min, max, size, bytes, material names, and water_volumes (name, min, max) if any.
```

## 三、模組清單

> **狀態（2026-12-04）：A、B、C 三批 18 件已全部交付並驗收通過**（尺寸、原點、面數、材質、`water_volume` 皆符合；各房間自帶的 `floor_slab` 由程式隱藏，改用 `kit_floor_lobby`）。還缺的件在第九節 D 批。

格子規格：一格 **6 m × 6 m**，一格的中心在原點。牆壓在格子的邊線上（牆的中心線在邊上，厚 0.3 m），所以相鄰兩格的牆可以共用。門洞固定在邊的正中央，寬 1.8 m、高 2.4 m、上緣拱形，這樣任何兩個房間都能接起來。現有的商店房間（5.14 × 4.14 m）維持原樣，由程式放進某一格，不用重做。

| 批 | 檔名 | 大小（公尺） | 面數上限 | 說明 |
|---|---|---|---|---|
| A | `kit_floor_lobby` | 6 × 6 | 2000 | 大廳米色地磚 |
| A | `kit_wall_straight` | 長 6、高 3.0、厚 0.3 | 1500 | 白牆藍色腰帶 |
| A | `kit_wall_door` | 長 6、高 3.0、厚 0.3 | 2500 | 正中央拱形門洞 |
| A | `kit_wall_corner` | 0.3 × 0.3 × 3.0 | 600 | 轉角柱 |
| A | `hall_coral` | 6 × 6 | 8000 | 珊瑚缸展間，**先做這個驗證** |
| B | `shop_cash_register` | 0.35 × 0.3 × 0.3 | 1000 | 放在櫃台上 |
| B | `shop_plush_shelf` | 1.2 × 1.6 × 0.45 | 4500 | 擺滿玩偶的貨架 |
| B | `shop_display_tank_low` | 1.2 × 0.6 × 0.45 | 2500 | 白底矮魚缸 |
| B | `shop_goods_table` | 1.0 × 0.8 × 0.7 | 2500 | 擺小盒子與瓶子的矮桌 |
| C | `hall_forest` | 6 × 6 | 8000 | 森林缸展間 |
| C | `hall_jellyfish` | 6 × 6 | 9000 | 圓形水母展間 |
| C | `hall_ocean_tunnel` | 12 × 6（兩格） | 12000 | 海洋大缸與玻璃隧道 |
| C | `hall_entrance` | 6 × 6 | 6000 | 入口與售票窗 |
| C | `kit_stairs` | 1.6 × 0.5 高 × 1.8 長 | 1500 | 通往水母展台 |
| C | `kit_railing_straight` | 長 2.0、高 0.9 | 800 | 木欄杆，彎處由程式轉角拼接 |
| C | `prop_info_sign` | 0.5 × 0.9 × 0.4 | 800 | 空白立牌 |
| C | `prop_bench` | 1.4 × 0.45 × 0.5 | 1200 | 長椅 |
| C | `prop_fern_tall` | 0.8 × 1.2 × 0.8 | 2500 | 大盆蕨類 |

## 四、A 批提示詞（地板與牆、珊瑚展間）

在共通規格後面貼上：

```
Build these five files.

1) kit_floor_lobby.glb — a 6 m x 6 m square floor slab, top surface at y=0, slab 0.2 m thick going down. The top is a checkerboard of 0.5 m square tiles alternating "tile beige" and "tile beige alt", each tile very slightly separated (1 cm gap showing a slightly darker beige grout) so the grid reads clearly. Rounded outer bottom edge is not needed. Max 2000 triangles. Name tile nodes "floor_tile_a" and "floor_tile_b", slab "slab_base".

2) kit_wall_straight.glb — a straight wall piece, 6.0 m long along X, 0.3 m thick (centered on z=0), 3.0 m high, standing on y=0. Cream-white wall surface with rounded top edge, a navy blue horizontal band across the lower 0.7 m (slightly proud of the wall by 1 cm), and a thin wood-colored cap strip on top. Both long faces are identical. Max 1500 triangles. Nodes: "wall_main", "band_blue", "cap_wood".

3) kit_wall_door.glb — same as kit_wall_straight but with a centered arched doorway: 1.8 m wide, 2.4 m tall including a semicircular arch top, cut all the way through. Wood-colored door frame trim around the opening. The blue band stops at the doorway. Max 2500 triangles. Nodes: "wall_main", "band_blue", "cap_wood", "door_frame".

4) kit_wall_corner.glb — a corner post, 0.3 m x 0.3 m, 3.0 m high, same white body, navy band and wood cap as the walls, with rounded vertical edges. Max 600 triangles. Nodes: "post_main", "band_blue", "cap_wood".

5) hall_coral.glb — a coral reef exhibition room for one 6 m x 6 m cell. Only a back wall on the -Z side (3.0 m high, 0.3 m thick, centered on z=-3.0, white with a pale pink lower band and a navy cap strip), with NO side walls and NO front wall; a pale beige floor slab 6 x 6 with top at y=0. Built against the back wall is a large display tank unit: a pale pink base cabinet 4.4 m wide, 1.2 m deep (from z=-2.85 to z=-1.65), 0.8 m high with two small doors on the front, topped by a thick teal-trimmed frame that surrounds a rectangular glass opening 4.0 m wide, 1.4 m high and 1.0 m deep which is left completely OPEN and EMPTY (no glass, no water). A wooden lighting bar spans the top of the frame. Inside the open area, on the tank bottom only, put a sand bed and a few solid pastel reef rocks, branching corals, a brain coral and a sea fan (use only coral pink, pale pink, light aqua and teal trim colors) so the tank is not bare but keep them below 0.5 m high so fish can swim above. Add a node "water_volume" marking the water box (about x -2.0..2.0, y 0.85..2.15, z -2.8..-1.75) and write it to the manifest. Max 8000 triangles. Nodes: "back_wall", "floor_slab", "cabinet_base", "tank_frame", "light_bar", "reef_decor", "water_volume".
```

## 五、B 批提示詞（商店補件，對照概念圖右下角）

```
Build these four files. Props have their origin at the bottom center.

1) shop_cash_register.glb — a cute pastel cash register that sits on a counter top: 0.35 m wide, 0.3 m deep, 0.3 m high, cream body with a mint green angled display screen (blank, no numbers), a row of tiny round colored buttons, a small pink drawer front, soft rounded edges. Max 1000 triangles.

2) shop_plush_shelf.glb — a wooden shelf unit 1.2 m wide, 1.6 m high, 0.45 m deep, light wood frame with 4 shelves, open on the +Z front. On the shelves sit about 8 simple cute plush toys made from rounded shapes in pastel colors: a fish, a round penguin, a whale, a starfish, a crab, a turtle, a seal, a jellyfish. No faces except two tiny black dot eyes. Keep each plush to a few hundred triangles. Max 4500 triangles total. Nodes: "shelf_frame" and one node per plush ("plush_fish", ...).

3) shop_display_tank_low.glb — a low display aquarium base: a white rectangular base box 1.2 m wide, 0.45 m deep, 0.25 m high with a thin pale-blue stripe, topped by a rectangular open frame (teal trim, rounded corners) 1.2 x 0.45 m and 0.35 m high that surrounds an EMPTY glass area (no glass, no water). Add a small pastel gravel bed and two small rocks on the tank floor. Add node "water_volume" marking the water box and write it to the manifest. Total height 0.6 m. Max 2500 triangles.

4) shop_goods_table.glb — a low wooden display table 1.0 m wide, 0.7 m deep, 0.8 m high, round-cornered top, with small decorations on the top: three stacks of pastel gift boxes with ribbons, two round-bellied glass-free bottles in solid pastel colors (no transparency), and a small basket of tiny seashells. No text. Max 2500 triangles.
```

## 六、C 批提示詞（其餘展間與道具）

```
Build these nine files. Rooms use a 6 m x 6 m cell centered at the origin with floor top at y=0 unless noted. Wall pieces sit on the cell edge, centered on it, 0.3 m thick, 3.0 m high. IMPORTANT: do NOT include a floor slab in the room pieces (the floor comes from kit_floor_lobby, placed by the game); only raised platforms, steps and pool basins are allowed. Wall cap strips are always the light-brown 'wood' color, never navy, so they match the kit walls.

1) hall_forest.glb — a freshwater forest tank room. Back wall on the -Z side only (white with a pale green lower band, wood cap, 3.0 m high, centered on z=-3.0). Built against it a rounded wooden arch alcove frame, 4.2 m wide, 2.4 m high, 1.3 m deep, with a thick rounded wood frame. Inside, left OPEN with no glass and no water: a solid pastel rocky cliff on the back, a few big rounded boulders, ferns, tall leafy plants and a shallow rock pool basin at the bottom. Node "water_volume" marks only the pool/water area (about 3.4 m wide, y 0.25..1.0). Max 8000 triangles.

2) hall_jellyfish.glb — a round jellyfish room. A circular raised platform of radius 2.4 m and 0.4 m high with a wood rim, floor top of the platform at y=0.4 (the floor around it is provided separately). A curved dark navy wall forming the back half-circle at radius 2.9 m, 2.8 m high, with five small round star-shaped lights (flat yellow shapes) on it, open to the front. On the platform stand three tall cylindrical tank frames (radius 0.45 m, 1.6 m high, dark navy base ring and top cap, the tubes themselves left empty with no glass). Nodes "water_volume_1".."water_volume_3" mark the cylinders. Leave a 1.8 m opening at the front of the platform for stairs. Max 9000 triangles.

3) hall_ocean_tunnel.glb — spans TWO cells: 12 m (X) x 6 m (Z), centered at the origin, no floor slab. Back wall on the -Z side, 12 m long, 3.0 m high, white with a navy band and a wood cap. Built against the back wall: a giant tank frame 11 m wide, 3.0 m high, 1.5 m deep (z -2.85..-1.35), thick navy frame with four vertical mullions, bottom at y=0.3; the glass area is left OPEN and EMPTY. In front of it a shallow pool basin with a pale rim 0.3 m high, 10 m x 1.8 m, left EMPTY, and a walkway tunnel crossing it: an arched tunnel frame 5 m long, 2.0 m inner width, 2.4 m high, made of rib arches every 0.8 m in navy and aqua with a pale blue tile path, no glass. Nodes "water_volume" (big tank, about x -5.3..5.3, y 0.5..2.8, z -2.7..-1.5) and "water_volume_pool" (the basin). Max 12000 triangles.

4) hall_entrance.glb — an entrance hall for one cell: a back wall on the -Z side with a wide arched doorway 3.0 m wide and 2.6 m high, a small ticket window beside it (white and blue with a tiny striped awning, blank, no text), a wood step in front of the door. No side walls and no floor slab. Max 6000 triangles.

5) kit_stairs.glb — a short straight staircase with 6 steps rising 0.5 m, 1.6 m wide, 1.8 m long, pale wood steps with white side walls, and a thin wood handrail on both sides. Origin at the bottom center of the first step, steps rise toward -Z. Max 1500 triangles.

6) kit_railing_straight.glb — a 2.0 m long, 0.9 m high wooden railing with round posts at both ends and a rounded top rail, light wood, with glass-free pastel blue panels between posts (solid color, not transparent). Origin at the bottom center. Max 800 triangles.

7) prop_info_sign.glb — a standing blank information board: two wooden legs and a rounded rectangular board tilted back slightly, 0.5 m wide, 0.9 m high, 0.4 m deep, blank face (no text). Max 800 triangles.

8) prop_bench.glb — a cute wooden bench 1.4 m wide, 0.45 m high, 0.5 m deep with a rounded seat and pastel blue side supports. Max 1200 triangles.

9) prop_fern_tall.glb — a tall potted fern in a round cream ceramic pot, 0.8 m wide and 1.2 m high, with many arching pastel green fronds. Max 2500 triangles.
```

## 七、我會怎麼驗收

- 尺寸、原點（地板頂面 y=0、腳在底部中央）、面數、材質數是否符合上表。
- 牆與地板能不能接起來：牆壓在格子邊線上，門洞在正中央。
- 玻璃與水是不是空的，`water_volume` 是否標出來（我會用它在程式裡畫水和玻璃）。
- 貼圖與顏色是否只用共通色票，沒有透明材質。
- 單一檔案載入失敗時商店仍然可以顯示，所以每個檔案都是獨立的。

## 八、之後怎麼拼

- 展館以 6 m 格子排列，鏡頭可以拖曳和縮放，每個展間點擊後切到對應的 2D 魚缸。
- 房間布局寫成資料（哪一格放哪個模組、哪面牆開門），加房間只要加一行。
- 魚與遊客用 2D 立繪，不需要 3D 模型。

## 九、D 批提示詞（還缺的件）

A、B、C 批都做完了，現在只缺「大廳邊界的矮牆」：整座展館的前方與右側不能蓋 3 公尺高的牆（鏡頭從前右上方看，會被擋住），但需要有矮牆把大廳圈起來，概念圖的大廳邊緣就是這樣。另外有一件可選的舷窗牆。

在共通規格後面貼上（圖片參考請附概念圖）：

```
Build these four files. Same rules as before: meters, Y up, +Z front, origin at the bottom center, flat colors only from the palette, one root node named like the file with named child nodes, no glass, no water, no text, single-sided materials, and a manifest JSON at the end. Wall cap strips are always the light-brown 'wood' color.

1) kit_wall_low_6m.glb — a LOW partition wall, 6.0 m long along X, 0.34 m thick centered on z=0, only 0.9 m high, standing on y=0. Same look as kit_wall_straight scaled down: cream-white wall surface with a rounded top, a navy blue band across the lower 0.35 m (slightly proud by 1 cm) and a thin wood cap strip on top. Both long faces identical. Max 1000 triangles. Nodes: "wall_main", "band_blue", "cap_wood".

2) kit_wall_low_3m.glb — exactly the same as kit_wall_low_6m but 3.0 m long (used in pairs to leave gaps for walkways). Max 700 triangles. Same node names.

3) kit_wall_low_corner.glb — a corner post 0.34 m x 0.34 m, 0.9 m high, same white body, navy band and wood cap as the low walls, with rounded vertical edges. Max 400 triangles. Nodes: "post_main", "band_blue", "cap_wood".

4) kit_wall_porthole.glb — a full-height wall piece like kit_wall_straight (6.0 m long, 0.34 m thick, 3.0 m high, white with a navy lower band and a wood cap) with one big round porthole 1.2 m in diameter centered at x=0, y=1.7, cut all the way through, framed by a teal ring 8 cm thick with 8 small round bolts, window left completely EMPTY (no glass). The navy band continues under the porthole. Max 3000 triangles. Nodes: "wall_main", "band_blue", "cap_wood", "porthole_ring", "porthole_bolts".
```

### 可選的加強（不急，也可以完全不做）

- **森林缸展間的植物偏小**：`hall_forest` 裡的植物只有拳頭大，缸看起來有點空。可以請 Gemini 重做一版「植物放大 2 倍、數量加到 15 株以上、加幾根垂下來的藤蔓」。
- **海洋隧道的拱肋偏細**：`hall_ocean_tunnel` 的隧道拱肋只有一條細線，可以要求「拱肋加粗到 0.12 m 並每 0.8 m 一道」。

這兩件我先用現有的版本接上遊戲，之後覺得需要再補。
