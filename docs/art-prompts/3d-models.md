# 3D 模型完整提示詞

給「商店人物與 3D 商店」用的 3D 模型。分兩批：**P1 現在要用**（8 位館長、小企鵝、商店場景 8 件），**P2 之後再說**（9 位 NPC、5 個展館模組）。建議先做 P1。

## 一、先看這張流程圖（人物）

```
現有 2D 館長圖（只有上半身）
   │  ⚠ 圖片轉 3D 需要「全身」，所以要先做這一步
   ▼
步驟 A：用你的生圖工具做「全身 A-pose 參考圖」（下面各角色的 A 提示詞；把原本的上半身圖一起上傳當參考，保持同一個角色）
   ▼
步驟 B：Meshy「圖片轉 3D」（上傳參考圖，用下面的設定）
   ▼
步驟 C：Meshy「綁骨架」→ 取得走路動作 → 再做待機動作
   ▼
把 .glb 檔放到 public/assets/models/ 上傳，我來接
```

**備案**：如果生圖工具做不出一致的全身圖，可以直接用各角色的「B 提示詞」在 Meshy 用文字生成，但五官與衣服會和 2D 頭像有些出入。

## 二、Meshy 設定

**人物（圖片轉 3D）**

| 項目 | 設定 |
|---|---|
| 模式 | 圖片轉 3D（Image to 3D） |
| 拓樸 | 智慧拓樸 smart topology，目標面數 **12000**（手機要順，不超過 15000） |
| 上色 | 要（textured） |
| PBR | **關**（我們要的是卡通平塗，不要金屬反光） |
| 貼圖解析度 | 有 2K 就選 2K；沒有就 4K，我之後會壓縮 |
| 姿勢 | **A-pose** |
| 格式 | GLB |

**綁骨架（Rigging）**

| 項目 | 設定 |
|---|---|
| 輸入 | 上色完成的那一個任務（不是未上色的預覽） |
| 身高 | **1.0 公尺**（Q 版小人，所有人物都用 1.0，場景尺寸才對得上） |
| 取得 | 綁骨架附贈的**走路 walking**（必要）、跑步 running（選用） |

**動作**：
- **待機 idle（必要）**：到動作目錄搜尋 `idle`，挑一個輕鬆自然、站著微微呼吸的。
- **揮手 wave（選用）**：搜尋 `wave`，歡迎客人用。
- **歡呼 cheer（選用）**：搜尋 `cheer` 或 `jump`，買東西成功時用。
- 動作是每個角色另外計費，點數有限的話，**先只做走路和待機**。

**小企鵝**不是人形，Meshy 的綁骨架通常認不出來。**只做步驟 A、B 取得靜態模型就好**，我用程式讓它擺動。

**商店場景（文字生成）**

| 項目 | 設定 |
|---|---|
| 模式 | 文字轉 3D：先預覽（Preview）看形狀，滿意再精緻化（Refine）上色 |
| PBR | **關** |
| 面數 | 超過目標面數的話，用 Remesh 重拓樸成三角面到目標值（各件目標在清單裡） |
| 格式 | GLB |

## 三、尺寸與檔名

- 人物身高 **1.0 公尺**；櫃台約 0.8 公尺高；貨架約 1.6 公尺高；商店房間約 5 × 4 公尺（清單裡有各件大小）。尺寸有偏差我可以在程式縮放，不用重做。
- 玻璃與水我用程式畫（透明材質），所以魚缸只做「木架與缸框」，不要玻璃、不要水。
- 檔名與位置：

```
public/assets/models/keeper_01.glb         綁好骨架的人物
public/assets/models/keeper_01_walk.glb    走路動作
public/assets/models/keeper_01_idle.glb    待機動作
public/assets/models/helper_penguin.glb    靜態模型
public/assets/models/shop_room_diorama.glb 場景件
```

## 四、風格守則（全部通用）

Q 版療癒、2.5 頭身、大眼睛、柔和粉彩卡通上色、平塗為主；不要寫實、不要文字與商標、沒有底座與背景。

---

## 五、人物（P1：8 位館長與小企鵝）

### keeper_01（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_01.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper boy with short black hair, white shirt with a blue sailor collar, navy shorts, white sneakers, a small orange fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_01.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper boy with short black hair, white shirt with a blue sailor collar, navy shorts, white sneakers, a small orange fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_02（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_02.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper girl with long brown hair and a red ribbon, mint t-shirt under a yellow apron, brown skirt, brown boots, a small fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_02.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper girl with long brown hair and a red ribbon, mint t-shirt under a yellow apron, brown skirt, brown boots, a small fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_03（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_03.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper with curly auburn hair and a navy visor cap, beige shirt under green overalls, brown boots, a small orange fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_03.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper with curly auburn hair and a navy visor cap, beige shirt under green overalls, brown boots, a small orange fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_04（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_04.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper girl with long pink twin tails, pastel lavender hoodie, white skirt, lilac sneakers, a small fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_04.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper girl with long pink twin tails, pastel lavender hoodie, white skirt, lilac sneakers, a small fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_05（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_05.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper with short silver-blue hair, white captain cap with a small anchor, navy jacket over a cream shirt, navy trousers, a small fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_05.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper with short silver-blue hair, white captain cap with a small anchor, navy jacket over a cream shirt, navy trousers, a small fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_06（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_06.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper girl with a black ponytail, red scarf, cream knit sweater, brown trousers, boots, a small orange fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_06.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper girl with a black ponytail, red scarf, cream knit sweater, brown trousers, boots, a small orange fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_07（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_07.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper girl with wavy blonde hair and a pastel flower crown, mint dress with a small collar, white shoes, a small fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_07.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper girl with wavy blonde hair and a pastel flower crown, mint dress with a small collar, white shoes, a small fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### keeper_08（館長）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/keeper_08.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper with messy brown hair and round glasses, denim jacket over a navy star-print shirt, dark trousers, sneakers, a small fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait keeper_08.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a friendly aquarium keeper with messy brown hair and round glasses, denim jacket over a navy star-print shirt, dark trousers, sneakers, a small fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### helper_penguin（店員）　※不綁骨架

> 小企鵝原圖 `public/assets/helper_penguin.webp` 本來就是全身站姿，**可以跳過步驟 A**，直接拿它做步驟 B 的圖片轉 3D。下面的 A 提示詞只在你想重畫一張更正面的圖時才用。

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/helper_penguin.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a tiny chubby penguin cashier with a blue apron and a small red bow tie, small flippers held slightly out, orange feet, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait helper_penguin.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a tiny chubby penguin cashier with a blue apron and a small red bow tie, small flippers held slightly out, orange feet, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

## 六、商店場景（P1，8 件，Meshy 文字生成）

### shop_room_diorama
大小：room, about 5 m x 4 m　目標面數：約 12000

```
Cute cozy aquarium shop interior as a small cutaway diorama: a square wooden floor slab with pale plank flooring, only two back walls and no ceiling, cream walls with a wooden lower wainscot, a large round porthole window in the left wall, a wooden door frame in the right wall, completely empty room with no furniture, no people, no text, soft pastel cel-shaded colors, clean low-poly stylized game asset
```

### shop_counter
大小：about 1.4 m wide, 0.8 m high　目標面數：約 6000

```
Cute wooden shop counter with a pastel pink top and rounded corners, a small fish-shaped cutout on the front panel, a small shelf underneath, empty top surface, no items on it, stylized low-poly game prop, soft pastel cel-shaded colors
```

### shop_shelf
大小：about 1.6 m high, 1.2 m wide　目標面數：約 6000

```
Tall wooden wall shelf with five empty shelves, pastel blue painted frame, a small fish-shaped decoration on top, no items on the shelves, stylized low-poly game prop, soft pastel cel-shaded colors
```

### shop_tank_stand
大小：about 1.2 m wide, 0.9 m high　目標面數：約 6000

```
Wooden aquarium stand cabinet with a rectangular open-top rim frame on top, rounded corners, pastel mint paint, two small doors on the front, completely empty: no glass, no water, no fish, no plants, stylized low-poly game prop, soft pastel cel-shaded colors
```

### shop_awning
大小：about 2 m wide, 2.2 m high　目標面數：約 6000

```
Striped pastel blue and white fabric awning over a small wooden shop front door frame, a blank hanging wooden fish-shaped signboard with no text, no door glass, stylized low-poly game prop, soft pastel cel-shaded colors
```

### shop_crates
大小：about 0.8 m wide　目標面數：約 3000

```
Stack of three small empty wooden crates with rope handles, one slightly tilted, stylized low-poly game prop, soft pastel cel-shaded colors
```

### shop_plant
大小：about 0.9 m high　目標面數：約 3000

```
Cute potted green leafy plant in a round cream ceramic pot, stylized low-poly game prop, soft pastel cel-shaded colors
```

### shop_lamp
大小：about 0.5 m high　目標面數：約 3000

```
Cute hanging pendant lamp shaped like a glass fishbowl dome with a warm glowing bulb inside, thin hanging cord, stylized low-poly game prop, soft pastel cel-shaded colors
```

---

# 以下是 P2（先不用做）

## 七、NPC 人物（9 位）

設定與流程同上。若點數吃緊，NPC 可以不綁骨架，做成靜態站姿。

### customer_professor（熟客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/customer_professor.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of an elderly marine biology professor with silver hair, round glasses, white lab coat over a blue shirt, grey trousers, brown shoes, a small fish-shaped pin, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait customer_professor.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, an elderly marine biology professor with silver hair, round glasses, white lab coat over a blue shirt, grey trousers, brown shoes, a small fish-shaped pin, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### customer_photographer（熟客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/customer_photographer.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a young woman photographer with a brown bob haircut and a green beret, pastel yellow cardigan, white blouse collar, brown skirt, a vintage camera hanging from her neck, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait customer_photographer.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a young woman photographer with a brown bob haircut and a green beret, pastel yellow cardigan, white blouse collar, brown skirt, a vintage camera hanging from her neck, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### customer_scaper（熟客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/customer_scaper.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a young man aquascaping enthusiast with a dark round flat cap, grey long-sleeve shirt under a green apron with a soil smudge, brown trousers, boots, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait customer_scaper.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a young man aquascaping enthusiast with a dark round flat cap, grey long-sleeve shirt under a green apron with a soil smudge, brown trousers, boots, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### customer_dessert（熟客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/customer_dessert.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a cheerful dessert-loving girl with chubby cheeks and light brown twin tails with star hair clips, pink apron over a white puff-sleeve top, pastel skirt, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait customer_dessert.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a cheerful dessert-loving girl with chubby cheeks and light brown twin tails with star hair clips, pink apron over a white puff-sleeve top, pastel skirt, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### customer_collector（熟客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/customer_collector.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a mysterious night collector with dark navy hair, dark indigo hooded cloak with silver star ornaments (hood down), cat-like eyes, dark boots, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait customer_collector.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a mysterious night collector with dark navy hair, dark indigo hooded cloak with silver star ornaments (hood down), cat-like eyes, dark boots, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### visitor_boy（遊客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/visitor_boy.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a little boy visitor with messy brown hair, yellow raincoat, blue shorts, red rain boots, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait visitor_boy.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a little boy visitor with messy brown hair, yellow raincoat, blue shorts, red rain boots, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### visitor_grandma（遊客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/visitor_grandma.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a smiling grandmother visitor with a grey bun, small round glasses, floral scarf, olive cardigan, long skirt, a cloth tote bag hanging on her shoulder, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait visitor_grandma.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a smiling grandmother visitor with a grey bun, small round glasses, floral scarf, olive cardigan, long skirt, a cloth tote bag hanging on her shoulder, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### visitor_tourist（遊客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/visitor_tourist.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a young backpacker tourist with a beige bucket hat, large backpack with a rolled sleeping mat, tan jacket, shorts, hiking boots, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait visitor_tourist.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a young backpacker tourist with a beige bucket hat, large backpack with a rolled sleeping mat, tan jacket, shorts, hiking boots, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

### visitor_schoolgirl（遊客）

**步驟 A：全身參考圖提示詞**（生圖工具，並附上 `public/assets/visitor_schoolgirl.webp` 當參考）

```
Slightly chibi kawaii cozy game character illustration of a schoolgirl visitor with long light brown twin tails and pastel hair ties, dark sailor school uniform with a navy bow and an ID card, pleated skirt, loafers, FULL BODY standing, front view, A-pose with both arms held slightly away from the body and legs slightly apart, both feet visible, 2.5-head-tall chibi proportions, bright expressive eyes, same character design as the attached bust portrait visitor_schoolgirl.webp, hands open and empty, clean soft pastel cel-shading with crisp dark-brown cel outline, flat even lighting with no cast shadow, isolated on a clean solid pure white background, centered with 10 percent margin, no text, no labels, no watermarks.
```

**步驟 B 備案：Meshy 文字生成提示詞**（姿勢選 A-pose）

```
Cute chibi kawaii game character, 2.5 heads tall with a big head, a schoolgirl visitor with long light brown twin tails and pastel hair ties, dark sailor school uniform with a navy bow and an ID card, pleated skirt, loafers, full body standing in A-pose, arms slightly away from body, hands open and empty, soft pastel cel-shaded flat colors, clean stylized smooth proportions, symmetrical, no base, no background
```

## 八、展館模組（5 件）

### hall_freshwater
大小：about 4 m wide　目標面數：約 12000

```
Cute diorama exhibition module: a large rectangular freshwater planted aquarium built into a wooden wall alcove, thick wooden frame, empty glass area left open with no glass and no water, a small floor slab, pastel green accents, stylized low-poly game asset
```

### hall_coral
大小：about 4 m wide　目標面數：約 12000

```
Cute diorama exhibition module: a large rectangular coral reef aquarium built into a pastel pink and white wall alcove, thick frame, empty glass area left open with no glass and no water, a small floor slab, stylized low-poly game asset
```

### hall_jellyfish
大小：about 5 m wide　目標面數：約 12000

```
Cute diorama exhibition module: a round jellyfish rotunda with a tall cylindrical tank frame in the middle, curved dark blue walls with small star lights, circular floor slab, tank glass area left open and empty, stylized low-poly game asset
```

### hall_ocean_tunnel
大小：about 6 m long　目標面數：約 15000

```
Cute diorama exhibition module: a curved underwater walkway tunnel frame with a large oval ocean pool behind it, arched ribs, pale blue tiled floor, tunnel glass and water left open and empty, stylized low-poly game asset
```

### hall_exit
大小：about 4 m wide　目標面數：約 12000

```
Cute diorama exhibition module: an exit hall with a wide arched doorway, a small ticket window, pastel wooden floor slab and short side walls, empty, no people, no text, stylized low-poly game asset
```
