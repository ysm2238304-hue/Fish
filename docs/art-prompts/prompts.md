# 其他美術素材提示詞（魚圖以外）

畫風沿用 100 張魚圖的 v2 版：柔和粉彩賽璐璐上色、亮面高光、深棕色硬描邊、可愛 Q 版比例。

## 使用說明

- **去背底色（`bg_key`）**：`white` 用於一般物件；`magenta`（#FF00FF）用於白色或淺色物件，避免和白底糊在一起；`dark_navy`（#0D1B2A）用於發光或半透明物件。`-` 表示整張場景圖，不去背。
- **尺寸**：`size` 欄是最終尺寸。生圖時用最高解析度，再縮小；背景用 16:9 與 9:16 兩種比例。
- **先試再批次**：每個群組先生成 1 張確認畫風，再批次生成。同一個工具、同一個模型，盡量固定風格參考。
- **檔名**：存成 `file` 欄的名稱（WebP），放進專案 `public/assets/`，我會依檔名讀取。
- **所有圖都不含文字**：AI 生成的文字常有錯字，招牌、按鈕、Logo 的文字由我在程式裡加。

## 不需要生圖的

- **商品卡、價格標籤、買賣按鈕、各種介面框**：用 CSS 做，比生圖更好切、更好調整。
- **Logo 文字**：由我用字型與 SVG 做；只有遊戲圖示（`app_icon`）需要生圖。
- **魚的剪影、成長階段、皇冠星光、擺尾**：全部用程式處理。
- **人物換裝紙娃娃**：AI 很難生出對得齊的分層零件。我建議階段一改用「館長頭像預設」（P2 的 8 張），或由我用程式組合出可換裝的向量人偶。
- **3D 模型與貼圖**：P2 的 3D 場景概念圖只是建模參考，實際模型要用 3D 工具另外產生。

優先順序：**P1** 做框架後的 2D 養成與進貨商店就用得到；**P2** 3D 館與換裝；**P3** 熟客、遊客、自動化道具與商店擴充。


# P1

## 魚缸背景

### A001 淡水雨林草缸・橫式
檔名：`bg_freshwater_landscape.webp` ｜ 尺寸：1920×1080 ｜ 去背底色：`-`

```
Cozy kawaii game 2D aquarium tank background illustration, 16:9 landscape, inside a lush freshwater rainforest planted aquarium, soft sunlit green water, blurred tall aquatic plants and driftwood silhouettes at the far left and right edges, pale sandy gravel floor along the bottom 12 percent of the frame, a large empty open-water area in the center for animated fish, no fish, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, soft painterly depth with gentle light rays, harmonious pastel palette.
```

### A002 淡水雨林草缸・直式
檔名：`bg_freshwater_portrait.webp` ｜ 尺寸：1080×1920 ｜ 去背底色：`-`

```
Cozy kawaii game 2D aquarium tank background illustration, 9:16 portrait, inside a lush freshwater rainforest planted aquarium, soft sunlit green water, blurred tall aquatic plants and driftwood silhouettes at the far left and right edges, pale sandy gravel floor along the bottom 12 percent of the frame, a large empty open-water area in the center for animated fish, no fish, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, soft painterly depth with gentle light rays, harmonious pastel palette.
```

### A003 熱帶珊瑚海水缸・橫式
檔名：`bg_coral_landscape.webp` ｜ 尺寸：1920×1080 ｜ 去背底色：`-`

```
Cozy kawaii game 2D aquarium tank background illustration, 16:9 landscape, inside a tropical coral reef saltwater aquarium, bright turquoise water, blurred pastel coral and reef rock silhouettes at the far left and right edges, white coral sand floor along the bottom 12 percent of the frame, a large empty open-water area in the center for animated fish, no fish, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, soft painterly depth with gentle light rays, harmonious pastel palette.
```

### A004 熱帶珊瑚海水缸・直式
檔名：`bg_coral_portrait.webp` ｜ 尺寸：1080×1920 ｜ 去背底色：`-`

```
Cozy kawaii game 2D aquarium tank background illustration, 9:16 portrait, inside a tropical coral reef saltwater aquarium, bright turquoise water, blurred pastel coral and reef rock silhouettes at the far left and right edges, white coral sand floor along the bottom 12 percent of the frame, a large empty open-water area in the center for animated fish, no fish, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, soft painterly depth with gentle light rays, harmonious pastel palette.
```

### A005 夢幻深海冷水缸・橫式
檔名：`bg_deepsea_landscape.webp` ｜ 尺寸：1920×1080 ｜ 去背底色：`-`

```
Cozy kawaii game 2D aquarium tank background illustration, 16:9 landscape, inside a deep-sea cold-water aquarium, deep indigo-navy water with faint glowing bioluminescent particles and drifting marine snow, blurred dark rock silhouettes at the far left and right edges, dark volcanic sand floor with a few tiny glowing specks along the bottom 12 percent of the frame, a large empty open-water area in the center for animated fish, no fish, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, soft painterly depth with gentle light rays, harmonious pastel palette.
```

### A006 夢幻深海冷水缸・直式
檔名：`bg_deepsea_portrait.webp` ｜ 尺寸：1080×1920 ｜ 去背底色：`-`

```
Cozy kawaii game 2D aquarium tank background illustration, 9:16 portrait, inside a deep-sea cold-water aquarium, deep indigo-navy water with faint glowing bioluminescent particles and drifting marine snow, blurred dark rock silhouettes at the far left and right edges, dark volcanic sand floor with a few tiny glowing specks along the bottom 12 percent of the frame, a large empty open-water area in the center for animated fish, no fish, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, soft painterly depth with gentle light rays, harmonious pastel palette.
```

## 魚缸裝飾

### A007 長葉水草叢
檔名：`decor_fw_vallisneria.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a clump of tall vallisneria aquatic grass, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, long flowing ribbon-like fresh green leaves of different heights, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A008 鐵皇冠
檔名：`decor_fw_java_fern.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a java fern plant on a small smooth stone, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, broad dark-green wavy fronds fanning outward, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A009 紅寶石水草
檔名：`decor_fw_ludwigia.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a bunch of red ludwigia stem plant, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, coral-red and pink oval leaves on slim upright stems, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A010 榕葉椒草
檔名：`decor_fw_anubias.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of an anubias plant, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, thick rounded glossy deep-green leaves on short stalks, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A011 綠球藻
檔名：`decor_fw_marimo.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a pair of marimo moss balls, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, soft fuzzy round velvet-green balls with tiny highlights, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A012 浮萍水芙蓉
檔名：`decor_fw_water_lettuce.webp` ｜ 尺寸：512×512 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game sprite illustration of a floating water lettuce rosette, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, pale lime-green ruffled leaves with tiny dangling white roots, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no labels, no watermarks.
```

### A013 沉木
檔名：`decor_fw_driftwood.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a small twisty driftwood branch, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, warm brown gnarled wood with a few patches of green moss, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A014 河石堆
檔名：`decor_fw_river_stones.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a stack of three smooth river stones, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, grey and cream rounded stones with soft green moss patches, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A015 枝狀珊瑚
檔名：`decor_cr_branch_coral.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a branching coral, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, rounded pink and peach branches with tiny polyp dots, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A016 腦珊瑚
檔名：`decor_cr_brain_coral.webp` ｜ 尺寸：512×512 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game sprite illustration of a round brain coral, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, cream and lilac maze-like swirling ridges, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no labels, no watermarks.
```

### A017 桌形珊瑚
檔名：`decor_cr_table_coral.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a table coral, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, flat layered turquoise plates on a short stem with pale edges, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A018 海扇
檔名：`decor_cr_sea_fan.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a purple sea fan, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, delicate lacy fan-shaped lavender branches on a short stem, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A019 海葵
檔名：`decor_cr_anemone.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a sea anemone, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, soft pink tentacles with glowing lilac tips on a cream base column, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A020 管狀海綿
檔名：`decor_cr_tube_sponge.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a cluster of tube sponges, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, three tall yellow tubes of different heights with open round tops, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A021 貝殼三件組
檔名：`decor_cr_shells.webp` ｜ 尺寸：512×512 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game sprite illustration of a trio of seashells: a conch, a scallop and a spiral shell, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, pearly cream and pink shells with soft ridges, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no labels, no watermarks.
```

### A022 珊瑚礁岩
檔名：`decor_cr_reef_rock.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a lumpy reef rock, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, grey-lilac porous rock with small holes and tiny pink coral bits, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A023 發光管蟲
檔名：`decor_ds_tube_worms.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of a cluster of glowing tube worms, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, pale tubes with soft blue glowing feathery tips, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```

### A024 螢光蘑菇珊瑚
檔名：`decor_ds_mushroom_coral.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of a bioluminescent mushroom coral, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, violet mushroom caps with glowing cyan dots and gills, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```

### A025 海帶
檔名：`decor_ds_kelp.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a strand of ribbon kelp, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, long wavy deep-teal blades with soft lighter veins, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A026 海筆
檔名：`decor_ds_sea_pen.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of a glowing sea pen, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, a feather-shaped body with rows of tiny golden glowing polyps on a thin stalk, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```

### A027 海底熱泉煙囪
檔名：`decor_ds_vent.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of a hydrothermal vent chimney, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, dark rock chimney with warm orange glowing minerals and a thin wisp of steam, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```

### A028 發光裂紋黑岩
檔名：`decor_ds_lava_rocks.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of a pile of black volcanic rocks, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, dark charcoal rocks with glowing amber cracks, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```

### A029 硨磲貝
檔名：`decor_ds_giant_clam.webp` ｜ 尺寸：512×512 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game sprite illustration of an open giant clam with a pearl inside, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, scalloped lavender shell edges, a shiny white pearl in the center, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no labels, no watermarks.
```

### A030 發光海百合
檔名：`decor_ds_crinoid.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of a glowing sea lily crinoid, straight-on side view, the base sits flat at the bottom of the image with no ground, no sand pile and no floor, centered with 15% margin, feathery violet arms radiating from a stalk with soft cyan glow, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```

## 圖示：貨幣

### A031 金幣
檔名：`icon_coin.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a shiny gold coin, front three-quarter view, centered with 15% margin, embossed tiny fish emblem in the center, thick rim, small sparkle, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A032 愛心幣
檔名：`icon_heart_coin.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a glossy pink heart-shaped token, front three-quarter view, centered with 15% margin, pearly highlights, small gold rim, tiny sparkle, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A033 皇冠標記
檔名：`icon_crown.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a tiny golden crown badge, front three-quarter view, centered with 15% margin, three rounded peaks, a small star on top, soft glow, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

## 圖示：飼料

### A034 普通飼料
檔名：`icon_food_basic.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a small cork-lidded glass jar of fish flakes, front three-quarter view, centered with 15% margin, colorful red, yellow and green flakes inside, lid slightly open, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A035 速長鮮蝦粒
檔名：`icon_food_shrimp.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a small wooden bowl of orange shrimp pellets, front three-quarter view, centered with 15% margin, a tiny cute shrimp perched on top of the pile, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A036 增艷亮鱗粉
檔名：`icon_food_sparkle.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of a small round jar of sparkling rainbow powder, front three-quarter view, centered with 15% margin, iridescent glitter, a tiny pink ribbon on the neck, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

### A037 親密果凍球
檔名：`icon_food_jelly.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of three glossy pink jelly balls, front three-quarter view, centered with 15% margin, tiny heart-shaped highlights, translucent and bouncy, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A038 星光突變餌
檔名：`icon_food_star.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of a handful of dark violet pellets, front three-quarter view, centered with 15% margin, golden star sparkles glowing around them, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

## 圖示：工具

### A039 玻璃刷
檔名：`icon_tool_scraper.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a handheld aquarium glass scraper, front three-quarter view, centered with 15% margin, pale blue sponge head with a short cream handle, tiny bubbles, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A040 撈魚網
檔名：`icon_tool_net.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a small round fish net with a wooden handle, front three-quarter view, centered with 15% margin, fine mint-green mesh, rounded rim, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A041 急救藥水
檔名：`icon_tool_potion.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a round-bottom glass flask of pink potion, front three-quarter view, centered with 15% margin, a cork stopper, a small white cross emblem, sparkles inside, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A042 拍立得相機
檔名：`icon_tool_camera.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a pastel retro instant camera, front three-quarter view, centered with 15% margin, cream body with a mint stripe, round lens, a tiny heart on the flash, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

## 圖示：情緒氣泡

### A043 開心愛心
檔名：`emote_heart.webp` ｜ 尺寸：128×128 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game emote icon, a round speech bubble containing a single glossy pink heart, centered with 15% margin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A044 肚子餓
檔名：`emote_hungry.webp` ｜ 尺寸：128×128 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game emote icon, a round speech bubble containing a tiny cartoon shrimp pellet and a small drool drop, centered with 15% margin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A045 生病
檔名：`emote_sick.webp` ｜ 尺寸：128×128 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game emote icon, a round speech bubble containing a pale green swirl and a tiny thermometer, centered with 15% margin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A046 閃亮
檔名：`emote_sparkle.webp` ｜ 尺寸：128×128 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game emote icon, a round speech bubble containing three golden four-point stars, centered with 15% margin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A047 想睡
檔名：`emote_sleepy.webp` ｜ 尺寸：128×128 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game emote icon, a round speech bubble containing three small stacked crescent moons and stars, centered with 15% margin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

## 商店

### A048 進貨商店背景・橫式
檔名：`shop_bg_landscape.webp` ｜ 尺寸：1920×1080 ｜ 去背底色：`-`

```
Cozy kawaii game 2D shop interior background illustration, 16:9 landscape, a pastel aquarium supply shop with wooden shelves of jars and tanks along the back wall, soft warm lamp light, a clear wooden counter area in the center left empty for UI cards, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, harmonious pastel palette.
```

### A049 進貨商店背景・直式
檔名：`shop_bg_portrait.webp` ｜ 尺寸：1080×1920 ｜ 去背底色：`-`

```
Cozy kawaii game 2D shop interior background illustration, 9:16 portrait, a pastel aquarium supply shop with wooden shelves of jars and tanks along the back wall, soft warm lamp light, a clear wooden counter area in the lower center left empty for UI cards, no characters, no text, no watermarks, clean soft pastel cel-shading with smooth glossy highlights, harmonious pastel palette.
```

### A050 商店招牌（空白）
檔名：`shop_sign.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of a hanging wooden shop sign shaped like a cute fish, front view, centered with 15% margin, a blank smooth plank-colored face left empty, two short rope hangers on top, tiny seashell decorations, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

## 魚卵

### A051 淡水魚卵
檔名：`egg_freshwater.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of fish eggs, straight-on side view, resting at the bottom of the image with no ground, centered with 15% margin, a small cluster of clear jelly-like fish eggs each with a tiny dark dot inside, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A052 珊瑚海魚卵
檔名：`egg_coral.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game sprite illustration of fish eggs, straight-on side view, resting at the bottom of the image with no ground, centered with 15% margin, a small cluster of pearly pink translucent eggs with soft sparkles, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no labels, no watermarks.
```

### A053 深海魚卵
檔名：`egg_deepsea.webp` ｜ 尺寸：512×512 ｜ 去背底色：`dark_navy`

```
Slightly chibi kawaii cozy game sprite illustration of fish eggs, straight-on side view, resting at the bottom of the image with no ground, centered with 15% margin, a single glowing blue-lilac egg orb with tiny floating light specks, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat dark navy #0D1B2A background, no text, no labels, no watermarks.
```


# P2

## 網站圖示

### A054 遊戲圖示（無文字）
檔名：`app_icon.webp` ｜ 尺寸：1024×1024 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game app icon, a smiling round pastel-blue fish peeking out of a glossy water bubble with tiny sparkles, centered with 15% margin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

## 相簿

### A055 拍立得相框（中間空白）
檔名：`polaroid_frame.webp` ｜ 尺寸：512×512 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI illustration of a pastel instant-photo frame with a thick white border, tiny heart sticker on the lower corner, the photo area in the center filled with flat magenta #FF00FF, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

## 館長頭像預設

### A056 館長頭像 1
檔名：`keeper_01.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, short black hair, wearing white shirt with a blue sailor collar, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A057 館長頭像 2
檔名：`keeper_02.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, long brown hair with a red ribbon, wearing yellow apron, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A058 館長頭像 3
檔名：`keeper_03.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, curly auburn hair, wearing green overalls, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A059 館長頭像 4
檔名：`keeper_04.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, pink twin tails, wearing pastel lavender hoodie, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A060 館長頭像 5
檔名：`keeper_05.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, short silver-blue hair, wearing white captain cap and navy jacket, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A061 館長頭像 6
檔名：`keeper_06.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, black ponytail, wearing red scarf and cream sweater, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A062 館長頭像 7
檔名：`keeper_07.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, wavy blonde hair with a flower crown, wearing mint dress, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A063 館長頭像 8
檔名：`keeper_08.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a friendly aquarium keeper, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, messy brown hair and round glasses, wearing denim jacket, a small fish-shaped pin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

## 3D 場景概念圖

### A064 3D 館全景
檔名：`diorama_overview.webp` ｜ 尺寸：2048×2048 ｜ 去背底色：`-`

```
Isometric miniature diorama concept art for a cozy 3D game, a whole miniature aquarium building seen from a high isometric angle, left wing with freshwater and coral halls, a round glowing jellyfish rotunda on the second floor, a huge ocean pool with a transparent undersea tunnel at the back right, a small shop area at the front right, cobblestone entrance path, tilt-shift look, soft pastel cel-shaded toy-like 3D style, clean simple backdrop, no text, no watermarks, no people unless stated.
```

### A065 淡水與珊瑚館
檔名：`diorama_freshwater_coral.webp` ｜ 尺寸：2048×2048 ｜ 去背底色：`-`

```
Isometric miniature diorama concept art for a cozy 3D game, the left wing of a miniature aquarium, a lush rainforest planted tank and a bright coral reef tank side by side with glowing blue water and wooden frames, tilt-shift look, soft pastel cel-shaded toy-like 3D style, clean simple backdrop, no text, no watermarks, no people unless stated.
```

### A066 水母圓廳
檔名：`diorama_jellyfish.webp` ｜ 尺寸：2048×2048 ｜ 去背底色：`-`

```
Isometric miniature diorama concept art for a cozy 3D game, a round miniature aquarium rotunda with a glass cylinder tank of softly glowing jellyfish in the middle and dim starry blue ambient lighting, tilt-shift look, soft pastel cel-shaded toy-like 3D style, clean simple backdrop, no text, no watermarks, no people unless stated.
```

### A067 大洋池與海底隧道
檔名：`diorama_ocean_tunnel.webp` ｜ 尺寸：2048×2048 ｜ 去背底色：`-`

```
Isometric miniature diorama concept art for a cozy 3D game, a miniature giant ocean pool with a transparent glass tunnel running through it and silhouettes of large fish and a manta ray overhead, tilt-shift look, soft pastel cel-shaded toy-like 3D style, clean simple backdrop, no text, no watermarks, no people unless stated.
```

### A068 出口商店區
檔名：`diorama_shop.webp` ｜ 尺寸：2048×2048 ｜ 去背底色：`-`

```
Isometric miniature diorama concept art for a cozy 3D game, a miniature exit shop area with modular wooden shelves, a counter, a hanging fish sign and small stalls, warm lantern light, tilt-shift look, soft pastel cel-shaded toy-like 3D style, clean simple backdrop, no text, no watermarks, no people unless stated.
```

### A069 夜間藍光秀
檔名：`diorama_night.webp` ｜ 尺寸：2048×2048 ｜ 去背底色：`-`

```
Isometric miniature diorama concept art for a cozy 3D game, the whole miniature aquarium at night with glowing blue and violet tank lights, starry sky and warm lanterns along the path, tilt-shift look, soft pastel cel-shaded toy-like 3D style, clean simple backdrop, no text, no watermarks, no people unless stated.
```


# P3

## 人物

### A070 熟客：海洋教授
檔名：`customer_professor.webp` ｜ 尺寸：512×512 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game character illustration of an elderly marine biology professor, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, silver hair, round glasses, white lab coat, a small fish-shaped pin, gentle smile, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, centered with 15% margin, no text, no labels, no watermarks.
```

### A071 熟客：攝影小姐
檔名：`customer_photographer.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a young woman photographer, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, bob haircut, beret, pastel yellow cardigan, a vintage camera hanging from her neck, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A072 熟客：造景控
檔名：`customer_scaper.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a young man aquascaping enthusiast, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, round cap, green apron with a soil smudge, holding tiny tweezers and a small aquatic plant, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A073 熟客：甜點吃貨
檔名：`customer_dessert.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a cheerful dessert-loving girl, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, chubby cheeks, pink apron, holding a fork and a small pastel cupcake, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A074 熟客：夜行收藏家
檔名：`customer_collector.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a mysterious night collector, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, dark indigo hooded cloak with silver ornaments, cat-like eyes, holding a small glowing lantern, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A075 遊客：小男孩
檔名：`visitor_boy.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a little boy visitor, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, yellow raincoat, pointing excitedly, wide eyes, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A076 遊客：奶奶
檔名：`visitor_grandma.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a smiling grandmother visitor, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, floral scarf, holding a cloth tote bag, small round glasses, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A077 遊客：背包客
檔名：`visitor_tourist.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a young backpacker tourist, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, bucket hat, large backpack, holding a map, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A078 遊客：學生
檔名：`visitor_schoolgirl.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a schoolgirl visitor, front-facing bust-up portrait, 2.5-head-tall chibi proportions, bright expressive eyes, twin tails, school uniform, holding a lollipop, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

### A079 小企鵝工讀生
檔名：`helper_penguin.webp` ｜ 尺寸：512×512 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game character illustration of a tiny chubby penguin cashier, front-facing full body standing, 2.5-head-tall chibi proportions, bright expressive eyes, blue apron, small bow tie, holding a gold coin, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, centered with 15% margin, no text, no labels, no watermarks.
```

## 紀念與漂流

### A080 紀念珍珠（白）
檔名：`pearl_white.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of a single glossy white pearl, front three-quarter view, centered with 15% margin, soft sheen, tiny sparkle, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

### A081 紀念珍珠（粉）
檔名：`pearl_pink.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a single glossy pink pearl, front three-quarter view, centered with 15% margin, soft sheen, tiny sparkle, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A082 紀念珍珠（藍）
檔名：`pearl_blue.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a single glossy sky-blue pearl, front three-quarter view, centered with 15% margin, soft sheen, tiny sparkle, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A083 漂流瓶
檔名：`drift_bottle.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a corked glass drift bottle, front three-quarter view, centered with 15% margin, a rolled paper note with a tiny heart seal inside, small seashell tied on the neck, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

## 自動化道具

### A084 自動餵食器
檔名：`device_feeder.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of an automatic fish feeder, front three-quarter view, centered with 15% margin, a small mint-green dispenser with a round lid and a clip to attach to a tank, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A085 自動除藻機
檔名：`device_algae_bot.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of a tiny cute algae-cleaning robot, front three-quarter view, centered with 15% margin, round white body with a soft blue brush, two dot eyes, small treads, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

### A086 恆溫維生器
檔名：`device_thermostat.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of an aquarium heater and life-support device, front three-quarter view, centered with 15% margin, slim glass tube with a warm orange glow and a small pastel control dial, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A087 自動收銀機
檔名：`device_register.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a cute cash register, front three-quarter view, centered with 15% margin, pastel pink body with a tiny fish icon on the screen and a gold coin slot, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

## 商店商品

### A088 禮品店：魚玩偶
檔名：`goods_plush.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a plush fish toy, front three-quarter view, centered with 15% margin, soft round blue fabric body with stitched details and a tiny heart patch, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A089 禮品店：海洋雪花球
檔名：`goods_snowglobe.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of an ocean snow globe, front three-quarter view, centered with 15% margin, a glass dome with a tiny whale inside and floating glitter, wooden base, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A090 禮品店：貝殼鑰匙圈
檔名：`goods_keychain.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of a seashell keychain, front three-quarter view, centered with 15% margin, a pink scallop shell with a small pearl, a silver ring, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

### A091 甜點吧：水母布丁
檔名：`goods_pudding.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a jellyfish pudding cup, front three-quarter view, centered with 15% margin, a clear dome of blue jelly with a cream-colored jellyfish shape inside, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A092 甜點吧：氣泡汽水
檔名：`goods_soda.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a bubble soda glass, front three-quarter view, centered with 15% margin, turquoise fizzy drink with a straw, a tiny gummy fish and floating bubbles, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A093 甜點吧：魚形燒
檔名：`goods_taiyaki.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a fish-shaped taiyaki pastry, front three-quarter view, centered with 15% margin, golden brown cake with a little steam and cream filling peeking out, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A094 缸工坊：空魚缸
檔名：`goods_empty_tank.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of a small empty glass aquarium cube, front three-quarter view, centered with 15% margin, clear glass with pastel blue silicone edges and a tiny sparkle, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```

### A095 缸工坊：底砂袋
檔名：`goods_gravel.webp` ｜ 尺寸：256×256 ｜ 去背底色：`white`

```
Slightly chibi kawaii cozy game UI item icon of a small paper bag of colorful aquarium gravel, front three-quarter view, centered with 15% margin, pastel pebbles spilling from the top, a tiny fish label shape without text, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid pure white background, no text, no letters, no watermarks.
```

### A096 缸工坊：LED 燈條
檔名：`goods_led.webp` ｜ 尺寸：256×256 ｜ 去背底色：`magenta`

```
Slightly chibi kawaii cozy game UI item icon of an aquarium LED light bar, front three-quarter view, centered with 15% margin, slim white bar with a soft blue-white glow and small mounting clips, clean soft pastel cel-shading with smooth glossy highlights and crisp dark-brown cel outline, isolated on a clean solid flat magenta #FF00FF background, no text, no letters, no watermarks.
```
