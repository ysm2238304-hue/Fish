# 作圖總清單（只放要丟給 Gemini 的）

> 這份是**唯一的作圖方向文件**：要生成什麼、尺寸多少、整段提示詞怎麼貼。遊戲功能、音效、雲端等不在這裡。
> 舊的 `furniture-modules.md` 內容已併入本檔；`hall-modules.md`（展館骨架，已完成）與 `characters-25d.md`（人物，已有 18 張）仍是歷史參考。

## 一、怎麼用

1. **3D 模組**：每次新對話，**附上水族館概念圖**，先貼「二、共通規格」，再貼要做的那一批（一批 4～6 件，不要一次全做）。
2. **2D 立繪**：附上對應人物的半身頭像或站姿當外觀參考，先貼「七、人物共通風格」，再貼單一人物的描述。
3. 做完把 `.glb`／`.webp` 和 manifest（清單檔）傳給我，我檢查、放進遊戲、截圖給你看。尺寸差一點我在程式裡縮放，不用重做。
4. **建議順序：G 批展示缸（先做，因為會直接增加展出上限）→ H 批廣場 → 人物。** E、F 批已交付完成。

## 二、共通規格（3D 模組，每次先貼這段）

```
You are generating game-ready 3D assets as .glb files by writing the glTF directly from a Python script (pygltflib / trimesh / numpy; no Blender). The attached concept image shows the target look: a cute, cozy, pastel aquarium building with soft rounded forms, thick white walls with a blue stripe, warm wooden trim, flat colors. Match that style. Build ONLY the pieces I list in this message.

HARD RULES for every file:
- Units are meters. Y is up. +Z is the FRONT of the piece. The game camera looks from the front-right and above (about 35 degrees), so put detail on the +Z and +X faces.
- Origin: props and furniture have their origin at the bottom center of the object (x=0, z=0, bottom at y=0). Wall-mounted pieces have their origin at the center of their BACK face, with +Z pointing out of the wall. Floor tiles are centered at x=0, z=0 with the TOP surface at y=0 (the slab may extend down to y=-0.2).
- One root node named exactly like the file (e.g. "prop_planter_long"); every logical part is a separate named child node (e.g. "frame_wood", "soil", "leaves").
- Flat colors only: no textures, no vertex colors. PBR metallicFactor 0, roughnessFactor between 0.85 and 1.0. One material per color with a descriptive name. doubleSided = false. Normals point outward.
- Use only this palette (approximate sRGB hex): wall white #F5F8FB, navy #1F4E8C, mid blue #3B7DBF, light aqua #BFE3F2, wood #D8A872, wood light #EAC99A, wood dark #B07D4F, tile beige #EFE2CC, tile beige alt #E6D6BC, leaf green #6DBF7A, leaf dark #3F9A62, coral pink #F2A7A0, teal trim #4FD1C5, rock gray #9AA5AD, rock warm #B8A89A, pale pink #F8D6D8, sand #F1E3BF. For props only you may also use butter yellow #F7E7A9, mint #BFE8D2, peach #F9C9B6.
- NO glass, NO water, NO fish, NO people, NO text or logos. Anything that looks like water (a fountain spout) is a solid opaque stylized shape.
- Triangle budget per file is given with each piece. Do not exceed it. Round corners with a few bevel segments, not hundreds.
- Self-check before you answer: reload each file you wrote, print its size, min, max and triangle count, and fix anything that does not match the spec.

OUTPUT: one .glb per piece, named exactly as given, plus one manifest JSON listing for each file: file, vertices, triangles, min, max, size, bytes, material names.
```

## 三、E 批：家具與道具（大廳、商店前空地的主力）

每批先貼共通規格，再貼該批提示詞。尺寸為 寬×深×高（公尺）。

### E1（先做）：大廳地標與動線

```
Make these props as separate .glb files. Cute pastel aquarium-lobby style, chunky rounded forms, flat colors from the palette. Each piece has its origin at the bottom center, +Z front, and a single root node named like the file. Stay under the triangle budget in parentheses.

1. prop_planter_long (1500 tris), 2.0 x 0.55 x 0.7 m: a long low planter: wood-dark frame with wood-light slats on the +Z and +X sides, soil top, and a lush row of 5 fern and leafy plants with a few pink and yellow round flowers rising to 0.7 m.
2. prop_whale_fountain (3000 tris), 1.8 x 1.8 x 1.5 m: a round pale-blue basin 1.8 m wide and 0.45 m high with a white rim, and on a central rock a chubby pastel-blue whale statue tilted upward, a solid light-aqua water spout shape (opaque, stylized, not real water) curling from its blowhole up to 1.5 m, two tiny black dot eyes.
3. prop_snack_cart (2500 tris), 1.4 x 0.8 x 1.7 m: a two-wheeled wooden snack cart: cream box body with a teal-and-white striped awning umbrella on a pole reaching 1.7 m, a pink counter on top with three ice cream cones in pastel colors and two round paper cups, wooden handles at the back.
4. prop_photo_board (1500 tris), 1.3 x 0.5 x 1.9 m: a standing photo board on two wooden feet: a flat painted board of a cute smiling pastel fish shape (coral pink and aqua) with an OPEN oval hole at head height for a face (cut through the board), light-wood frame, thickness 0.1 m.
5. prop_rug_round (800 tris), diameter 3.0 m, height 0.03 m: a flat round rug with concentric rings of light aqua, cream, and a thin navy outer ring, soft rounded edge.
```

### E2：咖啡區與小擺設

```
(same rules as E1)
1. prop_cafe_table (1200 tris), 0.9 x 0.9 x 0.8 m: a round table with a light-wood top, a single stout white pedestal base, and a small mint parasol on a pole rising to 2.0 m through the center (the parasol is opaque).
2. prop_cafe_chair (800 tris), 0.45 x 0.45 x 0.85 m: a small round-backed chair with wood legs and a pale-pink cushion, seat height 0.45 m.
3. prop_floor_lamp (1000 tris), 0.4 x 0.4 x 2.2 m: a floor lamp with a round wood-dark base, a slim pole, a big rounded cone shade in opaque butter yellow.
4. prop_trash_bin (600 tris), 0.45 x 0.45 x 0.7 m: a round bin in mint color with a lid with a small slot, two white wave stripes made as raised geometry.
5. prop_poster_board (1000 tris), 1.2 x 0.12 x 1.8 m: a freestanding board on two wooden legs with a navy-blue panel showing abstract overlapping fish silhouettes in aqua, coral pink and cream as raised flat shapes (no text), wooden frame.
```

### E3：展缸旁與庭院

```
(same rules as E1)
1. prop_step_stool (600 tris), 0.6 x 0.45 x 0.35 m: a small two-step wooden stool with rounded edges and a pale-pink top.
2. prop_feed_bucket (700 tris), 0.45 x 0.45 x 0.5 m: a wooden bucket with metal-gray hoops, a rope handle and a scoop sticking out; contents are a mound of tiny tan pellets.
3. prop_net_stand (1000 tris), 0.6 x 0.5 x 1.6 m: a wooden rack with two fish nets (round teal loops with a lightly checked net surface as a flat disc, wood poles) leaning in it.
4. prop_fence_2m (800 tris), 2.0 x 0.12 x 0.9 m: a low picket fence section, white pickets with rounded tops on a wood rail, one end post higher than the pickets.
5. prop_flower_bed (2000 tris), 2.4 x 1.2 x 0.5 m: a brick-style rim flower bed (rim in rock warm), filled with dozens of low round flowers in pink, butter yellow and white over leaf-green foliage.
6. prop_barrel_rain (800 tris), 0.7 x 0.7 x 0.9 m: a wooden barrel with metal-gray hoops, with tufts of green water plants coming out of the top.
```

### E4：室內角落

```
(same rules as E1)
1. prop_sofa_two (1800 tris), 1.6 x 0.8 x 0.8 m: a chunky two-seat sofa in light aqua with two cream cushions, short wooden legs, rounded arms.
2. prop_side_table (600 tris), 0.5 x 0.5 x 0.55 m: a round side table with wood legs, holding a small potted succulent (rosette) in a pale-pink pot.
3. prop_bookshelf_low (1500 tris), 1.2 x 0.35 x 1.0 m: a low wooden bookshelf, three shelves, filled with chunky book spines as colored blocks (no text) and one small plush fish on top.
4. prop_display_pedestal (1000 tris), 0.8 x 0.8 x 1.0 m: a round white pedestal with a thin teal band, and on top an opaque stylized coral branch and two shells.
```

## 四、F 批：牆面、戶外、吊飾、地面、展間專屬

### F1：牆面裝飾（牆現在是光的，最便宜的熱鬧來源；原點在背面中心）

```
(same rules as E1; wall-mounted: origin at the center of the BACK face, +Z points out of the wall)
1. deco_frame_fish (800 tris), 0.9 x 0.06 x 0.7 m: a wood-framed picture: a flat pastel painting of abstract overlapping fish silhouettes in aqua, coral pink and cream on a navy ground, no text.
2. deco_frame_small_set (1200 tris), 1.4 x 0.05 x 0.5 m: a row of three small frames of different sizes, each with a flat relief shape: a shell, a starfish, a seahorse.
3. deco_wall_lamp (600 tris), 0.3 x 0.25 x 0.35 m: a wall sconce with a wood bracket and an opaque butter-yellow rounded shade.
4. deco_banner_wave (1000 tris), 0.7 x 0.05 x 1.6 m: a hanging cloth banner on a wood rod with wave stripes in navy, aqua and cream, with two small tassels, no text.
5. deco_ring_buoy (900 tris), 0.7 x 0.12 x 0.7 m: a life ring buoy in coral pink and white quarter sections hung on a small hook.
6. deco_shelf_wall (1000 tris), 1.2 x 0.25 x 0.25 m: a floating wooden wall shelf with a few seashells, a small opaque jar of sand and a small plant.
```

### F2：戶外與庭院（商店外與展館旁的空地）

```
(same rules as E1)
1. prop_tree_round (2500 tris), 2.0 x 2.0 x 3.2 m: a chunky round-crowned tree with a short wood trunk, leaf green and leaf dark foliage clumps, in a small round dirt bed.
2. prop_bush_round (1000 tris), 1.0 x 1.0 x 0.8 m: a round bush with a few pink flowers.
3. prop_lamp_post (1200 tris), 0.4 x 0.4 x 3.0 m: a garden lamp post with a navy post and a rounded opaque butter-yellow lantern.
4. prop_path_stones (1000 tris), 2.0 x 0.8 x 0.05 m: a set of flat round stepping stones in rock warm and rock gray with moss-green edges.
5. prop_fountain_small (2000 tris), 1.2 x 1.2 x 1.0 m: a round two-tier pastel fountain with a solid light-aqua stylized water shape (opaque).
6. prop_picnic_table (1500 tris), 1.8 x 1.4 x 0.8 m: a wooden picnic table with two attached benches and a pale-pink tabletop.
7. prop_signpost_arrows (1200 tris), 0.7 x 0.2 x 2.0 m: a wood post with three arrow boards pointing different ways, each with a small raised fish, coral or jellyfish emblem (no text).
```

### F3：吊飾（從上方垂下；原點在串的一端）

```
(same rules as E1; hanging pieces: origin at the top attachment point)
1. deco_lantern_string (1500 tris), 4.0 x 0.1 x 0.5 m: a drooping string of 9 round paper lanterns in pastel colors on a thin cord.
2. deco_jelly_mobile (2500 tris), 1.2 x 1.2 x 1.6 m: a hanging mobile of five opaque pastel jellyfish shapes with ribbon tentacles on a ring.
3. deco_pennant_flags (1200 tris), 4.0 x 0.05 x 0.6 m: a string of triangular pennant flags in navy, aqua, cream, coral and mint, no text.
```

### F4：地面變化（規則同 `kit_floor_lobby`：6 m 格子，頂面 y=0）

```
(floor tiles: 6 x 6 m, centered at x=0, z=0, top surface at y=0, slab down to y=-0.2)
1. kit_floor_wood_6m (1500 tris): a wooden plank floor in wood and wood light planks, thin dark seams.
2. kit_floor_grass_6m (1500 tris): a grass lawn with a few small daisy flats.
3. kit_path_curve (2000 tris): a tile with a curved sand-colored path through grass, the path entering at the middle of the south edge and leaving at the middle of the east edge.
```

### F5：展間專屬擺設（讓每個展間有主題）

```
(same rules as E1)
1. prop_reef_rocks_dry (1800 tris), 1.4 x 1.0 x 0.9 m: a dry decorative reef rock cluster in rock warm with a few opaque coral branches in coral pink.
2. prop_driftwood_log (1200 tris), 1.6 x 0.5 x 0.6 m: a big driftwood log with a couple of small leaf-green sprouts.
3. prop_wood_bridge_small (1500 tris), 2.4 x 1.0 x 0.6 m: a small arched wooden footbridge with simple rails.
4. prop_glow_crystals (1500 tris), 1.0 x 0.8 x 0.9 m: a cluster of opaque pastel blue and violet crystals standing in a rock base.
5. prop_anchor_big (1500 tris), 0.9 x 0.5 x 1.4 m: a large navy anchor leaning on a coiled rope on a wood pedestal.
6. prop_treasure_chest (1200 tris), 0.8 x 0.5 x 0.5 m: a cute wooden treasure chest with the lid slightly open and butter-yellow coins as flat discs (no text).
```

## 四之二、G 批：可購買的展示缸（4 型，每型只做一個模型）

> 水色（淡水／珊瑚／深海）、玻璃與水面由程式依區域上色，**所以每型只要一個檔**。模型只做「缸體與缸內擺設」，玻璃面留空。
> 玩家會把缸放在廣場上並旋轉 90°，所以**四面都要好看**（不能有光禿禿的背面）。
> 水體用空節點標示（和現有展間相同）：一個空節點，`translation` ＝水體中心，`scale` ＝水體大小（公尺），不旋轉。方缸叫 `water_volume`，圓缸叫 `water_volume_round`（`scale.x = scale.z = 直徑`）。水體頂面要比缸沿低 0.08 m。

```
(same rules as E1. Extra rules for tanks:
- Model only the cabinet, the frame posts, the rim and lid, and the things INSIDE the tank (sand floor, rocks, plants). Leave every glass face EMPTY (no panels, no glass), the game adds glass and water.
- Keep everything inside the tank below 60 percent of the water height so fish can swim above it.
- Every side must look finished, the player can turn the tank in quarter turns.
- Add the empty water node described per piece. Use the palette; the cabinet in white with a navy or teal stripe, trim in wood.)

1. prop_tank_mini_desk (2500 tris), 0.9 x 0.5 x 0.75 m: a tiny desktop tank on a short white cabinet with two wooden feet. Cabinet 0.4 m tall, rounded corners, a tiny drawer front on +Z. Tank frame in wood light, rim in teal trim, small sand floor, one rock, one leaf-green plant. Water node: water_volume, translation (0, 0.58, 0), scale (0.78, 0.28, 0.38).
2. prop_tank_column (3500 tris), diameter 1.0 x height 2.4 m: a tall round cylinder tank on a round white cabinet base (0.5 m tall) with a navy stripe, 6 slim wood posts around the glass area, a thick round teal rim and a round white lid ring on top with a small butter-yellow lamp bump. Sand floor and a rock pile with plants inside. Water node: water_volume_round, translation (0, 1.35, 0), scale (0.86, 1.7, 0.86).
3. prop_tank_island (4500 tris), diameter 2.0 x height 1.5 m: a low wide round island tank that people walk around: a round white base drum (0.5 m tall) with a mid-blue stripe, a wide wood-light rim ring on top that doubles as a leaning ledge, 8 slim posts, a sand floor, a central rock mound with coral pink opaque coral branches and leaf-green plants whose top stays below the water top. Water node: water_volume_round, translation (0, 0.95, 0), scale (1.7, 0.8, 1.7).
4. prop_tank_wall_long (5000 tris), 3.2 x 0.8 x 1.9 m: a long room-divider tank seen from both long sides: a white base cabinet 0.55 m tall with a navy stripe and wood trim, slim wood end posts and a top rail with a teal trim rim, NO back panel (both long sides are open glass areas), sand floor and a driftwood piece and rocks and plants inside, arranged so both sides look nice. Water node: water_volume, translation (0, 1.2, 0), scale (2.9, 1.0, 0.56).
```

## 四之三、H 批：廣場遮陽與欄杆

> 廣場地磚、大門、售票亭、階梯已由 V12（G1 包）交付，不用再做。這批只剩遮陽與欄杆轉角；沒有也能先上線。

```
(same rules as E1; props: origin at the bottom center)
1. prop_pergola_6m (4000 tris), 6.0 x 3.0 x 2.4 m: an open wooden pergola in wood and wood dark: four posts with rounded caps (0.18 m square) at the corners, two long beams and five cross slats on top, small teal trim brackets, NO roof panel. Add three empty nodes named mount_hang_1, mount_hang_2, mount_hang_3 at the underside of the front beam (x = -2, 0, 2; y = 2.7; z = 1.2), where lantern strings will hang.
2. prop_parasol_cafe (1500 tris), 2.2 x 2.2 x 2.4 m: a cafe parasol with a wood pole and a round canopy in navy and white wedge stripes with a scalloped edge, on a round stone base in rock gray.
3. kit_railing_corner (700 tris), 0.9 x 0.9 x 0.91 m: a 90 degree corner for the existing kit_railing_straight: same posts, rails and panels, so the two connect (the straight one is 2.02 m long, 0.09 m thick, 0.91 m tall).
```

## 四之四、I～N 批：給家具商店與市集的新商品（選配，一批最多 6 件）

> **目前的方案不需要它們**：P2（家具商店）和 P3（展示缸）要的模型都已交付。這幾批是讓商店「貨架更豐富」、市集和海岸更像樣，做越多越好玩，但可以一批一批慢慢來。
> **建議順序：M 市集攤位 → I 海洋主題 → J 休閒座椅 → K 庭園 → L 室內與展示 → N 海景。**
> 共通規格同「二」；下面每批開頭的括號是該批的補充規則，每件的尺寸是 寬 x 深 x 高（公尺）。

### M 批：海洋市集攤位（東邊海岸市集解鎖後使用）

```
(same rules as E1; props: origin at the bottom center, +Z is the front where the customer stands. No text anywhere: use small flat icons (a fish, a shell, a cup) on boards.)
1. stall_fish_market (3500 tris), 2.4 x 1.4 x 2.4 m: a market stall with four wood posts, a navy and white striped scalloped awning, a wood counter at the front with a shallow ice tray holding five flat stylized fish shapes in aqua, coral pink and butter yellow, and a small hanging scale.
2. stall_souvenir (3500 tris), 2.4 x 1.4 x 2.4 m: same frame with a coral pink and white striped awning, two wood shelves behind the counter with seashells, small round plush animals (a penguin, a whale, a jellyfish) and little glass-free jars of sand.
3. stall_drinks (3000 tris), 2.0 x 1.2 x 2.3 m: a compact drink stall with a mint and white striped awning, a wood counter with three big opaque jars (peach, mint, light aqua) with wooden lids and a stack of cups, and a small round menu board with icons.
4. prop_market_signboard (900 tris), 0.9 x 0.4 x 1.5 m: an A-frame sidewalk board in wood with a navy board panel showing a flat fish icon and two small seashell icons.
5. prop_fish_baskets (1000 tris), 1.0 x 0.7 x 0.5 m: three woven baskets of different heights, one with flat stylized fish, one with shells, one with a leaf-green plant.
6. prop_balloon_bunch (900 tris), 0.5 x 0.5 x 1.8 m: five solid pastel balloons (aqua, coral pink, butter yellow, mint, peach) on thin strings tied to a small stone weight.
```

### I 批：海洋主題擺飾

```
(same rules as E1; props: origin at the bottom center. Cute, chunky, smooth shapes.)
1. prop_ship_wheel_stand (1200 tris), 0.9 x 0.5 x 1.3 m: a wooden ship steering wheel with eight spokes mounted on a short wood post with a stone base, a coil of navy rope around the post.
2. prop_whale_statue (2500 tris), 1.6 x 0.8 x 1.2 m: a smiling mid-blue whale sculpture arching up from a round stone base with wave relief, a small cream belly, no water spout.
3. prop_lighthouse_mini (2200 tris), 0.9 x 0.9 x 2.6 m: a small striped lighthouse in white and navy bands with a butter yellow opaque lamp room and a teal roof, on a round rock base.
4. prop_shell_chair (1800 tris), 1.0 x 0.9 x 1.1 m: a giant open scallop shell used as an armchair, pale pink shell with a peach cushion, small pearl beads on the rim.
5. prop_coral_sculpture (2200 tris), 1.1 x 0.8 x 1.5 m: a tall decorative coral cluster with branching arms in coral pink and pale pink on a rock warm base, no leaves.
6. prop_penguin_statue (1800 tris), 0.7 x 0.6 x 1.0 m: a cute chubby penguin statue in navy and white standing on a small round stone plinth, matching a round-bodied mascot look.
```

### J 批：休閒座椅與野餐

```
(same rules as E1; props: origin at the bottom center. The seat pieces face +Z.)
1. prop_deck_chair (1500 tris), 0.7 x 1.3 x 0.95 m: a folding wooden deck chair with a navy and white striped canvas seat, reclined.
2. prop_hammock_stand (2000 tris), 2.6 x 0.8 x 1.3 m: a wooden A-frame hammock stand with a coral pink and cream striped hammock sagging between the posts.
3. prop_stool_round (700 tris), 0.4 x 0.4 x 0.45 m: a round wooden stool with a mint cushion.
4. prop_picnic_set (1200 tris), 1.8 x 1.4 x 0.35 m: a flat checkered picnic blanket in pale pink and cream with a wicker basket, two opaque cups and a plate of sandwiches on it (a low walkable piece: keep everything under 0.35 m).
5. prop_tea_table_set (1500 tris), 1.0 x 1.0 x 0.8 m: a small round table with a teapot, two cups and a cake stand, with two tiny stools tucked under it.
6. prop_bench_curved (1800 tris), 2.2 x 0.9 x 0.85 m: a gently curved three-seat wooden bench with a navy back rail, leg shapes in wood dark.
```

### K 批：庭園

```
(same rules as E1; props: origin at the bottom center.)
1. prop_arch_flower (2500 tris), 2.0 x 0.6 x 2.4 m: a wooden garden arch (two posts and a curved top) wrapped with leaf-green vines and pale pink and butter yellow flower blobs.
2. prop_birdbath (1200 tris), 0.8 x 0.8 x 1.0 m: a stone bird bath on a short pedestal with a solid opaque light aqua water disc and one small round bird (cream and navy).
3. prop_mailbox_fish (900 tris), 0.4 x 0.4 x 1.2 m: a wood post holding a mailbox shaped like a smiling fish in mid blue with a coral pink flag.
4. prop_hedge_2m (1200 tris), 2.0 x 0.7 x 1.0 m: a trimmed rounded hedge in leaf green and leaf dark with tiny pale pink flower dots.
5. prop_tulip_pots (1500 tris), 1.0 x 0.5 x 0.6 m: three terracotta-colored pots of different heights (peach) holding tulips in coral pink, butter yellow and pale pink.
6. prop_pond_small (2000 tris), 1.8 x 1.8 x 0.3 m: a small garden pond: a ring of rock gray stones around a SOLID opaque light aqua surface (top at 0.12 m) with three leaf-green lily pad discs and one pale pink flower.
```

### L 批：室內與展示

```
(same rules as E1; props: origin at the bottom center. Open fronts, no glass.)
1. prop_display_case (2000 tris), 1.0 x 0.5 x 1.2 m: an open-front wooden display cabinet with three shelves holding seashells, a starfish and a small sand jar, a navy top trim.
2. prop_globe_stand (1500 tris), 0.6 x 0.6 x 1.0 m: a pastel world globe (aqua oceans, mint and sand land, no text or lines of writing) in a wooden ring stand.
3. prop_telescope (1200 tris), 0.7 x 0.7 x 1.5 m: a telescope on a wooden tripod, body in navy with butter yellow rings.
4. prop_bookcase_tall (2200 tris), 1.2 x 0.4 x 2.0 m: a tall wooden bookcase with colorful book spines in palette colors, a seashell, a small plant and a tiny ship in a bottle (opaque).
5. prop_armchair (1800 tris), 0.8 x 0.8 x 0.9 m: a cozy rounded armchair in pale aqua with a peach cushion and wood legs.
6. prop_rug_rect (700 tris), 2.0 x 1.4 x 0.03 m: a flat rectangular rug with a wave pattern in light aqua, cream and mid blue and a fringe (walkable, keep it under 0.03 m high).
```

### N 批：海景（放在東邊海面與岸邊，不能走上去）

```
(same rules as E1; props: origin at the waterline center (bottom at y=0). The sea is a flat surface at y=0 and is NOT part of these files. Sizes are larger, these are scenery.)
1. prop_lighthouse_big (3500 tris), 2.0 x 2.0 x 6.0 m: a tall lighthouse in white and navy bands with a teal roof, a butter yellow opaque lamp room, a small balcony ring, standing on a round rock base.
2. prop_sailboat_small (2500 tris), 2.6 x 3.0 x 3.2 m: a cute small sailboat with a cream hull and a navy stripe, a mast with a white sail and a small coral pink flag. The hull bottom sits at y=-0.1.
3. prop_buoy_floating (800 tris), 0.6 x 0.6 x 1.0 m: a floating channel buoy in coral pink and white bands with a small butter yellow top light.
4. prop_rowboat_moored (1800 tris), 1.0 x 2.6 x 0.5 m: a little wooden rowboat in wood and wood light with a navy trim and two oars resting inside, a coil of rope at the bow.
5. prop_rock_sea_cluster (1800 tris), 2.0 x 2.0 x 1.2 m: a cluster of three smooth rocks in rock gray and rock warm sticking up out of the sea with a pale pink starfish on the biggest one.
```

## 五、模型交付後我怎麼驗收

尺寸、原點、面數、材質與朝向都會檢查；原點不對、朝向相反、面數超標的我會請你重做，**尺寸偏差、位置微調我自己處理**。

## 六、交付清單

**2026-12-04 全部交付並通過檢查（45 件 3D、6 位訪客含走路圖、館長 6 套服裝）。** 已放進展館的與尚未用到的：

- [x] 已放進展館：花槽 ×2、鯨魚噴水池、地毯、小吃推車、沙發、邊桌、立燈 ×2、垃圾桶 ×2、路標、礁岩、寶箱、浮木、飼料桶、魚網架、踏台、水晶、西牆的兩幅畫與兩盞壁燈、商店前空地的小徑草地、樹、灌木、路燈、咖啡桌椅、拍照立牌、花圃
- [ ] 檔案已在 `public/assets/models/`、還沒擺進去（等位置或之後再用）：野餐桌、矮柵欄、小噴泉、海報板、低書櫃、展示台、踏石、小木橋、船錨、雨水桶、咖啡椅（已用 2 張）、橫幅、救生圈、壁架、燈籠串、水母吊飾、三角旗、木地板與草地地磚（草地已用在彎路磚）
- [ ] 選配、待交付：I～N 批 35 件（見四之四）
- [x] 2026-12-04 交付（V15，尚待驗收）：G 批展示缸 4 件、H 批 7 件（含地磚、廊架、咖啡傘、欄杆轉角、繩樁）
- [x] V12 已交付（廣場）：大門、售票亭、迎賓階梯、羅盤磚、波浪磚、海岸步道磚（還沒擺進展館，P1 會用）
- [x] 訪客 6 位（含走路圖）已加入遊客池
- [x] 館長 `keeper_01` 的 6 套服裝：用口碑星等解鎖（水手、黃雨衣 1★；魚紋睡衣、潛水裝 2★；夏日浴衣 3★；冬日毛衣 4★）


## 七、2D 立繪（人物，丟給 Gemini 生圖）

規格同 `characters-25d.md`：**1024×1024 正方形、透明或純白背景、全身、腳底貼畫布下緣中央（下方只留 3%）、人物約佔高度 85%、朝右的 3/4 側面、無地板與影子與文字**。檔名 `visitor_<名>.webp`，放 `public/assets/characters/`（你傳給我，我轉檔）。

### 人物共通風格（每次先貼）

```
Cute chibi full-body character for a cozy aquarium game, about 2.5 heads tall, same art style as the attached reference characters: clean cel-shading, thick dark brown outline, soft pastel colors, big shiny eyes. Full body from head to feet, standing, body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo. Square image, the feet touch the bottom center of the canvas with a very small margin, the figure fills about 85% of the height. Every figure must look like it belongs to the same set as the attached reference characters (same line weight, same head-to-body ratio, same eye style).
```

### 7.1 新訪客 6 位（附上現有訪客圖當風格參考）

```
Character: visitor_kid — a small boy about 6 years old in a yellow raincoat and blue boots, holding a red balloon shaped like a fish. Pose: standing, looking up with wonder, free hand raised.
```
```
Character: visitor_worker — a tired but smiling office worker in a gray suit with a loosened teal tie, holding a takeaway coffee cup and a lanyard badge (blank). Pose: relaxed stance, shoulders slightly down.
```
```
Character: visitor_grandpa — a kind old man with white mustache and a flat cap, light cardigan and brown trousers, holding a cane with one hand and a small fish-shaped paper bag with the other. Pose: standing gently upright.
```
```
Character: visitor_artist — a young woman with a messy bun, an oversized denim apron with paint stains, a beret, carrying a sketchbook under one arm and a pencil in her other hand. Pose: standing, looking sideways as if drawing.
```
```
Character: visitor_guide — a cheerful tour guide in a navy vest with white shirt, holding a small triangular flag in pastel colors (no text) up in one hand, a whistle around the neck. Pose: standing, one arm raised with the flag.
```
```
Character: visitor_diver_fan — a teenager in a sailor-style hoodie with a whale print, headphones around the neck, and a small plush octopus in a backpack. Pose: standing casually with one hand in the pocket.
```

### 7.2 走路圖（選配；每位兩張，附該人物的站姿當參考）

```
Use the attached standing image of this exact character. Redraw the SAME character with identical face, hair, clothes, proportions, line style, canvas size and feet baseline, but in a mid-stride walking pose facing right: RIGHT foot forward, left arm swinging forward. Keep everything else the same. Plain white background.
```
```
(same as above) ... LEFT foot forward, right arm swinging forward.
```
檔名：`<代號>_walk_1.webp`、`<代號>_walk_2.webp`。程式已支援，沒有時用彈跳加翻轉代替，所以不急。

### 7.3 館長換裝（先挑 1 位館長做 6 套，確認好看再擴）

附上該館長的站姿當參考，每套一張，檔名 `keeper_0X_outfit_<名>.webp`（換裝選單由我做）。

```
Use the attached standing image of this exact keeper. Redraw the SAME character with identical face, hair, proportions, line style, canvas size, pose and feet baseline, but change ONLY the outfit to: <outfit>. Plain white background.
```
把 `<outfit>` 換成下面其中一套：
- `sailor`：white sailor uniform with navy collar and a red neckerchief, white sailor hat.
- `diver`：a cute pastel orange wetsuit with a rolled-down top tied at the waist, a snorkel mask pushed up on the forehead.
- `raincoat`：a yellow raincoat with the hood down, rubber boots, a small umbrella shaped like a jellyfish.
- `pajamas`：a pale-blue pajama set with tiny fish pattern, slippers, a nightcap with a pom-pom.
- `festival`：a light summer yukata in aqua with white waves, an obi in coral pink, wooden sandals, a goldfish-shaped paper fan.
- `winter`：a cream knit sweater and a mint scarf, a bobble hat, mittens, boots.
