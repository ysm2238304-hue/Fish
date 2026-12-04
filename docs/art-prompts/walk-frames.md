# 走路圖完整提示詞（缺圖清單）

目前**還沒有走路圖**的人物共 24 位 × 2 張 = **48 張**。沒有走路圖的人物在遊戲裡只會彈跳滑行；圖放進去後**下次打開頁面就自動採用**（機制已完成，不用改程式）。

> 現有走路圖：訪客 5 位（`visitor_artist`、`visitor_diver_fan`、`visitor_grandpa`、`visitor_guide`、`visitor_kid`）。企鵝老闆平常站在櫃台後，不會走動，不需要走路圖。

## 先做哪些（建議順序）

1. **館長 8 位**（玩家一直看著的就是他）：`keeper_01`…`keeper_08`
2. **館長 1 的 6 套服裝**：`keeper_01_outfit_*`（換了服裝，走路也要換）
3. **顧客與訪客 10 位**：`customer_*`、`visitor_boy`／`grandma`／`schoolgirl`／`tourist`／`worker`

## 檔名與規格

- 檔名：`public/assets/characters/<代號>_walk_1.webp`（右腳在前）、`<代號>_walk_2.webp`（左腳在前）。
- **畫布大小和該角色的站姿圖一樣**（館長 1–8、顧客、多數訪客是 512×512；館長 1 服裝與 `visitor_worker` 是 1024×1024），透明背景 WebP。
- 人物約佔畫布高 85%，**腳底線在畫布高度 95%**，和站姿圖完全同一個位置，不然走路時會「跳位」。
- **朝右**（3/4 側面）；往左走時程式會自動鏡像，不要畫往左的版本。
- 三張（站姿、走路 1、走路 2）的臉、髮型、衣服、顏色、比例、線條必須完全一致，只有腳和手臂姿勢不同。
- 不要背景、地板、影子、文字、動態線。

## 怎麼生成

每張都把**該角色的站姿圖**（`public/assets/characters/<代號>.webp`）當唯一參考圖附上，然後貼下面的提示詞。提示詞 = 〈共通說明〉＋〈角色說明〉＋〈走路 1 或 2〉＋〈該角色的注意事項〉。下方每位角色都已經組好完整的兩段，直接複製即可。

### 共通說明（已含在每段裡）
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines.
```

### 走路 1（右腳在前）
```
Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 走路 2（左腳在前）
```
Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

## 逐一完整提示詞

### 館長 1（男孩，水手領上衣）　`keeper_01`　（參考圖 `keeper_01.webp`，512×512）

走路 1 → `keeper_01_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy, white short-sleeve sailor-collar shirt with blue collar, navy shorts, white sneakers, tiny orange fish badge. Both arms free to swing. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy, white short-sleeve sailor-collar shirt with blue collar, navy shorts, white sneakers, tiny orange fish badge. Both arms free to swing. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 2（長髮女孩，黃圍裙）　`keeper_02`　（參考圖 `keeper_02.webp`，512×512）

走路 1 → `keeper_02_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long wavy brown hair and a red hair ribbon, teal T-shirt, yellow apron with a tiny orange fish badge, brown skirt, brown boots. Both arms free to swing; the long hair sways slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_02_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long wavy brown hair and a red hair ribbon, teal T-shirt, yellow apron with a tiny orange fish badge, brown skirt, brown boots. Both arms free to swing; the long hair sways slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 3（捲髮，吊帶工作褲）　`keeper_03`　（參考圖 `keeper_03.webp`，512×512）

走路 1 → `keeper_03_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: curly auburn-haired person with a dark navy headband, beige T-shirt, green overalls with a tiny fish badge, brown boots. Both arms free to swing. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_03_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: curly auburn-haired person with a dark navy headband, beige T-shirt, green overalls with a tiny fish badge, brown boots. Both arms free to swing. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 4（粉色雙馬尾，紫帽 T）　`keeper_04`　（參考圖 `keeper_04.webp`，512×512）

走路 1 → `keeper_04_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long pink twin-tails, lavender hoodie with a small fish emblem, white pleated skirt, lilac sneakers. Both arms free to swing; the twin-tails sway slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_04_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long pink twin-tails, lavender hoodie with a small fish emblem, white pleated skirt, lilac sneakers. Both arms free to swing; the twin-tails sway slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 5（銀藍髮，海軍帽）　`keeper_05`　（參考圖 `keeper_05.webp`，512×512）

走路 1 → `keeper_05_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person with silver-blue hair under a white captain cap with an anchor emblem, navy jacket, navy trousers, white sneakers. Both arms free to swing; the cap stays on the head. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_05_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person with silver-blue hair under a white captain cap with an anchor emblem, navy jacket, navy trousers, white sneakers. Both arms free to swing; the cap stays on the head. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 6（黑馬尾，紅圍巾）　`keeper_06`　（參考圖 `keeper_06.webp`，512×512）

走路 1 → `keeper_06_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person with a black ponytail, red scarf, cream knit sweater, brown trousers, brown boots, brown gloves. Both arms free to swing; the ponytail sways slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_06_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person with a black ponytail, red scarf, cream knit sweater, brown trousers, brown boots, brown gloves. Both arms free to swing; the ponytail sways slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 7（金髮花冠，薄荷洋裝）　`keeper_07`　（參考圖 `keeper_07.webp`，512×512）

走路 1 → `keeper_07_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long wavy blonde hair and a flower crown, mint-green puff-sleeve dress, white socks, beige shoes. Both arms free to swing; the dress hem sways slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_07_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long wavy blonde hair and a flower crown, mint-green puff-sleeve dress, white socks, beige shoes. Both arms free to swing; the dress hem sways slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 8（棕捲髮，圓眼鏡，牛仔外套）　`keeper_08`　（參考圖 `keeper_08.webp`，512×512）

走路 1 → `keeper_08_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: young man with messy brown hair and round glasses, denim jacket over a dark shirt, dark jeans, brown sneakers. Both arms free to swing. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_08_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: young man with messy brown hair and round glasses, denim jacket over a dark shirt, dark jeans, brown sneakers. Both arms free to swing. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 1 服裝：潛水員　`keeper_01_outfit_diver`　（參考圖 `keeper_01_outfit_diver.webp`，1024×1024）

走路 1 → `keeper_01_outfit_diver_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy with diving goggles pushed up on the forehead, orange diving suit with the sleeves tied around the waist, white T-shirt, mint-green shoes. Both arms free to swing; the tied sleeves stay at the waist. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_outfit_diver_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy with diving goggles pushed up on the forehead, orange diving suit with the sleeves tied around the waist, white T-shirt, mint-green shoes. Both arms free to swing; the tied sleeves stay at the waist. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 1 服裝：夏日祭　`keeper_01_outfit_festival`　（參考圖 `keeper_01_outfit_festival.webp`，1024×1024）

走路 1 → `keeper_01_outfit_festival_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy in a light-aqua yukata with a wave pattern and a coral-pink sash, wooden geta sandals, holding a small round fish-pattern paper fan in one hand. The hand holding the fan stays close to the chest, only the other arm swings; short yukata-sized steps. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_outfit_festival_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy in a light-aqua yukata with a wave pattern and a coral-pink sash, wooden geta sandals, holding a small round fish-pattern paper fan in one hand. The hand holding the fan stays close to the chest, only the other arm swings; short yukata-sized steps. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 1 服裝：睡衣　`keeper_01_outfit_pajamas`　（參考圖 `keeper_01_outfit_pajamas.webp`，1024×1024）

走路 1 → `keeper_01_outfit_pajamas_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy in a pale-blue nightcap with a white pom-pom, light-blue pajamas with a small fish pattern, light-blue slippers. Both arms free to swing; the pom-pom bounces slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_outfit_pajamas_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy in a pale-blue nightcap with a white pom-pom, light-blue pajamas with a small fish pattern, light-blue slippers. Both arms free to swing; the pom-pom bounces slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 1 服裝：雨衣　`keeper_01_outfit_raincoat`　（參考圖 `keeper_01_outfit_raincoat.webp`，1024×1024）

走路 1 → `keeper_01_outfit_raincoat_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy in a yellow raincoat and blue rain boots, holding a mint-green jellyfish-shaped umbrella over his shoulder. The hand holding the umbrella stays on the handle at the shoulder, only the other arm swings. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_outfit_raincoat_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy in a yellow raincoat and blue rain boots, holding a mint-green jellyfish-shaped umbrella over his shoulder. The hand holding the umbrella stays on the handle at the shoulder, only the other arm swings. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 1 服裝：水手　`keeper_01_outfit_sailor`　（參考圖 `keeper_01_outfit_sailor.webp`，1024×1024）

走路 1 → `keeper_01_outfit_sailor_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy with a white sailor cap, white short-sleeve sailor shirt with a red neckerchief, navy shorts, white sneakers. Both arms free to swing. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_outfit_sailor_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy with a white sailor cap, white short-sleeve sailor shirt with a red neckerchief, navy shorts, white sneakers. Both arms free to swing. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 館長 1 服裝：冬季　`keeper_01_outfit_winter`　（參考圖 `keeper_01_outfit_winter.webp`，1024×1024）

走路 1 → `keeper_01_outfit_winter_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy with a mint-green knit beanie and matching scarf, cream chunky knit sweater, beige trousers, beige boots. Both arms free to swing, the scarf sways slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `keeper_01_outfit_winter_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: black-haired boy with a mint-green knit beanie and matching scarf, cream chunky knit sweater, beige trousers, beige boots. Both arms free to swing, the scarf sways slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 顧客：收藏家（深藍星空斗篷）　`customer_collector`　（參考圖 `customer_collector.webp`，512×512）

走路 1 → `customer_collector_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person wrapped in a dark navy hooded cloak with a star pattern, small glowing lantern held in front at waist height, dark boots. The lantern hand stays near the waist, only the other arm swings; the cloak hem swings with the stride. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `customer_collector_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person wrapped in a dark navy hooded cloak with a star pattern, small glowing lantern held in front at waist height, dark boots. The lantern hand stays near the waist, only the other arm swings; the cloak hem swings with the stride. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 顧客：甜點店女孩　`customer_dessert`　（參考圖 `customer_dessert.webp`，512×512）

走路 1 → `customer_dessert_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with light-brown twin-tails with small food-shaped hair clips, pink apron over a pale-pink dress, cream skirt, holding a fork in one hand and a small cupcake in the other. Both hands keep their items close to the body, small bouncy steps, twin-tails sway. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `customer_dessert_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with light-brown twin-tails with small food-shaped hair clips, pink apron over a pale-pink dress, cream skirt, holding a fork in one hand and a small cupcake in the other. Both hands keep their items close to the body, small bouncy steps, twin-tails sway. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 顧客：攝影師（貝雷帽）　`customer_photographer`　（參考圖 `customer_photographer.webp`，512×512）

走路 1 → `customer_photographer_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with a short brown bob and a green beret, mustard cardigan, brown pleated skirt, brown boots, a camera held at the chest with both hands. The camera stays held in front of the chest; only a gentle body bounce, feet clearly alternate. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `customer_photographer_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with a short brown bob and a green beret, mustard cardigan, brown pleated skirt, brown boots, a camera held at the chest with both hands. The camera stays held in front of the chest; only a gentle body bounce, feet clearly alternate. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 顧客：教授（白袍）　`customer_professor`　（參考圖 `customer_professor.webp`，512×512）

走路 1 → `customer_professor_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: elderly man with white-grey hair and round glasses, white lab coat over a blue shirt, grey trousers, holding a small brown notebook in one hand. The notebook hand stays at the waist, only the other arm swings; dignified steady walk. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `customer_professor_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: elderly man with white-grey hair and round glasses, white lab coat over a blue shirt, grey trousers, holding a small brown notebook in one hand. The notebook hand stays at the waist, only the other arm swings; dignified steady walk. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 顧客：水草造景師（鴨舌帽）　`customer_scaper`　（參考圖 `customer_scaper.webp`，512×512）

走路 1 → `customer_scaper_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: young man with a dark flat cap, grey long-sleeve shirt with a dark-green apron, brown trousers and boots, holding tweezers in one hand and a small aquatic plant in the other. Both hands stay close to the body holding the tools; relaxed walk. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `customer_scaper_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: young man with a dark flat cap, grey long-sleeve shirt with a dark-green apron, brown trousers and boots, holding tweezers in one hand and a small aquatic plant in the other. Both hands stay close to the body holding the tools; relaxed walk. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 訪客：男孩（黃外套）　`visitor_boy`　（參考圖 `visitor_boy.webp`，512×512）

走路 1 → `visitor_boy_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: boy with messy olive-brown hair, yellow hooded raincoat, red rain boots, one hand pointing forward. The pointing arm swings loosely instead of pointing; energetic steps. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `visitor_boy_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: boy with messy olive-brown hair, yellow hooded raincoat, red rain boots, one hand pointing forward. The pointing arm swings loosely instead of pointing; energetic steps. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 訪客：奶奶　`visitor_grandma`　（參考圖 `visitor_grandma.webp`，512×512）

走路 1 → `visitor_grandma_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: elderly woman with a grey bun and round glasses, olive cardigan and scarf, brown long skirt, a woven handbag on the arm. The handbag arm stays bent holding the bag, only the other arm swings; slow gentle steps. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `visitor_grandma_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: elderly woman with a grey bun and round glasses, olive cardigan and scarf, brown long skirt, a woven handbag on the arm. The handbag arm stays bent holding the bag, only the other arm swings; slow gentle steps. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 訪客：女學生（水手服）　`visitor_schoolgirl`　（參考圖 `visitor_schoolgirl.webp`，512×512）

走路 1 → `visitor_schoolgirl_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long light-brown twin-tails with pastel hair clips, dark sailor school uniform with a grey bow, dark pleated skirt, brown loafers, holding a colorful lollipop. Both arms swing lightly; the lollipop stays in the hand near the mouth or hip; twin-tails sway. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `visitor_schoolgirl_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: girl with long light-brown twin-tails with pastel hair clips, dark sailor school uniform with a grey bow, dark pleated skirt, brown loafers, holding a colorful lollipop. Both arms swing lightly; the lollipop stays in the hand near the mouth or hip; twin-tails sway. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 訪客：觀光客（背大背包）　`visitor_tourist`　（參考圖 `visitor_tourist.webp`，512×512）

走路 1 → `visitor_tourist_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person with a beige bucket hat, big backpack with a sleeping roll, beige jacket, green shorts, brown boots, holding an unfolded paper map. The map hand stays in front of the chest, the other arm swings; the backpack bounces slightly. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `visitor_tourist_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: person with a beige bucket hat, big backpack with a sleeping roll, beige jacket, green shorts, brown boots, holding an unfolded paper map. The map hand stays in front of the chest, the other arm swings; the backpack bounces slightly. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

### 訪客：上班族　`visitor_worker`　（參考圖 `visitor_worker.webp`，1024×1024）

走路 1 → `visitor_worker_walk_1.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: man with swept brown hair, grey blazer over a white shirt with a staff lanyard, grey trousers, brown shoes, holding a paper coffee cup in one hand. The cup hand stays bent at the waist, only the other arm swings; brisk steps. Pose: mid-stride walking, the RIGHT foot clearly forward and the LEFT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```
走路 2 → `visitor_worker_walk_2.webp`
```
Use the attached standing image of this exact character as the only reference. Redraw the SAME character with identical face, hair, hair color, clothes, colors, proportions (about 2.5 heads tall chibi), cel-shading, thick dark brown outline and line style. Same square canvas size as the reference, the figure fills about 85% of the height and its feet touch the same baseline near the bottom center (about 95% of the height). Body turned in three-quarter view facing the RIGHT side of the image. Plain flat white background, no floor, no shadow, no text, no logo, no motion lines. Character: man with swept brown hair, grey blazer over a white shirt with a staff lanyard, grey trousers, brown shoes, holding a paper coffee cup in one hand. The cup hand stays bent at the waist, only the other arm swings; brisk steps. Pose: mid-stride walking, the LEFT foot clearly forward and the RIGHT foot back (heel lifted), the arm opposite to the forward foot swings forward, the other arm swings back, body very slightly leaning forward. Cheerful relaxed walk.
```

## 交圖前檢查（每位）

- [ ] 兩張的腳底線都和站姿圖一樣（畫布高度 95%）
- [ ] 朝右；一張右腳在前、一張左腳在前
- [ ] 臉、髮型、衣服、手持物都和站姿一致
- [ ] 沒有背景、地板、影子、文字
- [ ] 畫布大小和站姿圖相同

## 放進遊戲

把檔案丟進 `public/assets/characters/` 即可（或交給我放）。走路圖的換幀節奏：每走 0.25 公尺換一張，兩張交替。
