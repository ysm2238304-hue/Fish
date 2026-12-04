# 缺少物件的參考圖提示詞（先生成圖，再拿去做 3D）

> **已過時（2026-12-04）：這份清單裡的 14 件模型已經全部做好並驗收，不需要再生參考圖。** 還缺的只有大廳矮牆等四件，提示詞在 `hall-modules.md` 第九節。

用途：每個還沒做的物件先生成**一張參考圖**，之後把這張圖和 `hall-modules.md` 裡對應的 3D 提示詞一起丟給 Gemini，做出來的模型會比較像。圖本身不會放進遊戲。

## 一、怎麼用

1. 每次生圖都**附上水族館概念圖**當風格參考（整座水族館那張），再貼「二、共通風格」，最後貼單一物件的提示詞。
2. **一次一個物件**，比例用 1:1（道具）或 4:3（房間）。滿意再下一個。
3. 檔名請存成 `ref_<名字>.png`（例如 `ref_shop_plush_shelf.png`），傳給我或存在你電腦上供做 3D 時附上。
4. 魚缸、水池的**玻璃和水都不要畫**：圖裡是空的框，因為遊戲裡玻璃與水是程式畫的。魚也不要畫。
5. 圖裡不要有人物、文字、商標。

## 二、共通風格（每次先貼這段）

```
Cute cozy aquarium game art, soft pastel colors, rounded chunky forms, clean flat cel-shading with gentle shadows, matching the style of the attached concept image (white walls with a navy blue stripe, warm light-wood trim, teal and pale pink accents, pale beige floor). Single subject, centered, shown from the front-right and above at about 35 degrees (isometric-like three-quarter view), on a plain very light blue background with a soft contact shadow. No people, no fish, no water, no glass reflections, no text, no logos, no watermark.
```

## 三、商店補件（對應水族館概念圖右下角）

### ref_shop_cash_register
```
A cute small pastel cash register that sits on a counter: cream body, a mint green angled display screen left blank, a row of tiny round colored buttons, a small pink drawer. Object only, about 35 cm wide.
```

### ref_shop_plush_shelf
```
A light-wood wall shelf unit with four shelves, open at the front, filled with about eight simple cute plush toys in pastel colors: a fish, a round penguin, a whale, a starfish, a crab, a turtle, a seal and a jellyfish, each with two tiny black dot eyes only. About 1.6 m tall and 1.2 m wide.
```

### ref_shop_display_tank_low
```
A low display aquarium base: a white rectangular base box with a thin pale-blue stripe, topped by a teal-trimmed open rectangular frame that is completely EMPTY (no glass, no water, no fish), a little pastel gravel and two small rocks on the bottom. About 1.2 m wide and 0.6 m tall.
```

### ref_shop_goods_table
```
A low wooden display table with a round-cornered top, decorated with three stacks of pastel gift boxes with ribbons, two round-bellied bottles in solid pastel colors (opaque, not transparent) and a small basket of tiny seashells. No text on anything. About 1 m wide and 0.8 m tall.
```

## 四、展館與大件（對應概念圖的其他房間）

房間圖請用「剖面小模型」的畫法：只有後牆和左牆，沒有天花板，像概念圖那樣。

### ref_hall_forest（淡水缸展間）
```
A cutaway diorama room, only a back wall and a left wall, no ceiling, a pale floor: a freshwater forest tank built into the back wall inside a rounded wooden arch alcove, 4 m wide. Inside the empty open tank area: a solid pastel rocky cliff, big rounded boulders, lush ferns and leafy plants, and a shallow rock pool at the bottom. The tank area is left open with no glass and no water.
```

### ref_hall_jellyfish（深海缸展間）
```
A cutaway diorama room, a round jellyfish room: a circular raised wooden platform with a wood rim, a curved dark navy back wall with a few small yellow star-shaped lights, and three tall cylindrical tank frames with dark navy base rings and top caps standing on the platform; the tubes are EMPTY (no glass, no water, no jellyfish). A small gap at the front of the platform for stairs.
```

### ref_hall_ocean_tunnel（大展缸與玻璃隧道）
```
A cutaway diorama room 12 m wide: a giant tank frame built into the back wall, thick navy frame with four vertical mullions, left completely EMPTY (no glass, no water, no fish); in front of it a shallow pool basin with a pale rim, also EMPTY, crossed by a walkway tunnel made of navy and aqua rib arches over a pale blue tile path, with no glass on the tunnel.
```

### ref_hall_entrance（入口）
```
A cutaway diorama entrance hall: a back wall with a wide arched doorway, a small ticket window beside it with a tiny striped blue and white awning (window and sign left blank, no text), a wooden step in front of the doorway, no side walls, no ceiling.
```

## 五、小件

### ref_kit_stairs
```
A short straight staircase of six pale wooden steps rising about 0.5 m, with white side walls and a thin wood handrail on both sides, 1.6 m wide.
```

### ref_kit_railing_straight
```
A straight 2 m wooden railing about 0.9 m high with round posts at both ends and a rounded top rail, light wood, with solid pastel blue panels between the posts (opaque, not transparent).
```

### ref_prop_info_sign
```
A standing blank information board: two wooden legs and a rounded rectangular board tilted back slightly, the face completely blank with no text. About 0.5 m wide and 0.9 m tall.
```

### ref_prop_bench
```
A cute wooden bench with a rounded seat and pastel blue side supports, about 1.4 m wide and 0.45 m high.
```

### ref_prop_fern_tall
```
A tall potted fern in a round cream ceramic pot, many arching pastel green fronds, about 0.8 m wide and 1.2 m tall.
```

### ref_kit_wall_porthole（可選）
```
A section of white aquarium wall 6 m long with a navy blue stripe along the bottom, a wood cap along the top, and one big round porthole window with a teal ring frame and small round bolts, the window glass left empty (no glass). Wall only.
```

## 六、建議順序

1. 先生成 **商店補件 4 張**（最小，最快看到效果）。
2. 再生成 **ref_hall_jellyfish**（它要當深海缸）和 **ref_hall_forest**。
3. 最後才是大展缸、入口和小件。
4. 每張圖生成後，附上圖片，用 `hall-modules.md` 裡對應的 3D 提示詞做成模型。
