# 人物 2.5D 全身圖（館長 8 位、顧客 5 位、企鵝老闆）

遊戲裡的人物是「站立的 2D 圖」放在 3D 展館裡。**程式已經準備好了**：只要把圖放進指定位置，下次打開頁面就會自動換上；缺哪張就用舊的半身頭像代替，不會壞。

> **狀態（2026-12-04）：18 張站姿圖已交付並接進遊戲**（館長 8、顧客 5、企鵝老闆、訪客 4：男孩、奶奶、女學生、觀光客），放在 `public/assets/characters/<代號>.webp`，腳底在畫布 95% 高度、人物佔 85% 高。**走路圖是選配**：之後想補，就加 `characters/<代號>_walk_1.webp`、`_walk_2.webp`（右腳在前、左腳在前），程式會自動使用；沒有時走路用彈跳加翻轉。

## 一、檔案命名

- 站姿（已完成）：`public/assets/characters/<代號>.webp`
- 走路（選配）：`public/assets/characters/<代號>_walk_1.webp`、`<代號>_walk_2.webp`
- 代號：館長 `keeper_01`…`keeper_08`、顧客 `customer_collector`／`customer_dessert`／`customer_photographer`／`customer_professor`／`customer_scaper`、`helper_penguin`、訪客 `visitor_boy`／`visitor_grandma`／`visitor_schoolgirl`／`visitor_tourist`。

## 二、圖的規格（很重要，程式靠這些來擺放）

1. **正方形畫布，建議 1024×1024**，背景透明（或純白、純綠方便我去背）。
2. **全身**，頭到腳；**腳底貼畫布下緣中央**，下方只留 3% 空白；人物約佔畫布高度 85%，左右各留一些空間。腳底位置每張都一樣，不然走路會「飄」。
3. **朝右**（身體與臉轉向畫面右側的 3/4 側面）。程式往左走時會自動左右翻轉，所以不要畫往左的版本，也不要在圖上放不對稱的文字。
4. 三張的**比例、服裝、頭身比、畫風完全相同**，只有腳和手的姿勢不同。
5. 不要地板、影子、背景物件（影子由程式畫）。

## 三、怎麼生成（先站姿，再用站姿改出走路）

### 共通風格（每次先貼）
```
Cute chibi full-body character for a cozy aquarium game, about 2.5 heads tall, same art style as the attached portrait: clean cel-shading, thick dark brown outline, soft pastel colors, big shiny eyes. Full body from head to feet, standing, body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo. Square image, the feet touch the bottom center of the canvas with a very small margin, the figure fills about 85% of the height.
```
每位都附上對應的**半身頭像**（`keeper_0X.webp` 等）當外觀參考，並在後面接一句服裝說明，例如：
```
Character: the girl from the attached portrait with long brown hair and a red ribbon, teal T-shirt, yellow apron with a tiny orange fish badge, brown shorts, white sneakers.
Pose: standing relaxed, both feet on the ground, one hand lightly raised in a small wave.
```

### 走路兩張（用同一張 idle 當參考圖）
```
Use the attached standing image of this exact character. Redraw the SAME character with identical face, hair, clothes, proportions, line style, canvas size and feet baseline, but in a mid-stride walking pose facing right: RIGHT foot forward, left arm swinging forward. Keep everything else the same. Plain white background.
```
```
(same as above) ... LEFT foot forward, right arm swinging forward.
```

### 企鵝老闆（`helper_penguin`）
站姿：站直、一隻鰭拿金幣。走路：兩隻腳掌一前一後、身體微傾（老闆平常站在櫃台旁，走路圖可晚點再補）。

## 四、檢查清單（每位交圖前）

- [ ] 腳底在畫布下緣中央，三張位置一致
- [ ] 朝右
- [ ] 三張衣服、髮型、臉完全一致
- [ ] 沒有背景、地板、影子、文字
- [ ] 尺寸 1024×1024（或其他正方形）
