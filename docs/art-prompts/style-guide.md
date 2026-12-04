# 展館風格規則

讓每一件新模型看起來都屬於同一座海生館。檢查工具：`npm run audit:style`（產出 `docs/art-prompts/style-audit.md`，列出用了色票外材質的模型）。

## 一、色票（`src/data/palette.ts`）

只用這些材質名，顏色就會和展館的牆、地、家具一致：

| 用途 | 材質名 |
|---|---|
| 木頭 | `wood`（暖木）、`wood_dark`（深木，底座與邊框）、`wood_light`（淺木） |
| 牆與白色 | `wall_white` |
| 海軍藍與藍 | `navy`（收邊帶、鐵件）、`mid_blue`、`light_aqua`（水藍）、`teal_trim`（青綠點綴） |
| 暖色 | `coral_pink`、`pale_pink`、`peach`、`butter_yellow` |
| 地與石 | `tile_beige`、`tile_beige_alt`（地磚）、`sand`、`rock_warm`、`rock_gray` |
| 綠 | `leaf_green`、`leaf_dark`、`mint`（**只給植物與花槽**） |
| 眼睛 | `eye_black`、`fish_eye` |

## 二、組合規則

1. **地板只有一種語言**：石磚家族（大廳磚、波浪磚、羅盤磚、海岸磚）。草地與木地板是玩家自己「換地磚」的選項，不是預設。
2. **牆**＝白牆＋離地 1.0–1.3 m 的海軍藍帶＋木頂。商店、展間、大廳都一樣。
3. **招牌與遮陽棚**用藍白條紋＋木框；青綠只當點綴（窗框、燈柱）。
4. **綠色只出現在植物上**（樹、灌木、花槽、盆栽），不鋪成一整片。
5. **高牆只放北側與西側**（相機從東南方看過來）。

## 三、做模型的共通風格詞（給 Meshy／圖轉 3D）

沿用 `docs/art-prompts/3d-models.md` 的風格，並加一句：

```
Soft pastel cel-shaded flat colors, clean low-poly stylized game asset, simple named materials only from this list: wood, wood_dark, wood_light, wall_white, navy, mid_blue, light_aqua, teal_trim, coral_pink, pale_pink, peach, butter_yellow, tile_beige, sand, rock_warm, rock_gray, leaf_green, leaf_dark, mint. No textures, no text, no logo.
```

模型慣例：公尺、Y 向上、正面 +Z、原點在底部中央、單一根節點。

## 四、現況（2026-12-04）

127 個模型裡，用色票外材質名的只有 `shop_*` 這一批（櫃台、貨架、魚缸架、盆栽、木箱、燈、遮陽棚）和 `prop_glow_crystals`。它們的顏色其實接近色票，但材質名不同，表示是另一次出圖。商店房間已改由展館自己的牆與磚組成；要連商店道具也完全統一，請照上面的風格詞重出這幾件。
