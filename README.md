# 水族館

雙人連線 3D 療癒水族館的網頁遊戲。目前可以玩的是**第一階段的 2D 魚缸**（創角、三種魚缸、餵食、摸魚收金幣、擦缸、生病與治療、拍立得照片、裝飾擺放），進遊戲會先看到**最小版的 3D 商店**（可走動、點櫃台買賣、點魚缸進 2D）。完整 3D 展館、雙人連線、配種等之後的階段尚未實作。

設計文件：`docs/superpowers/specs/2026-12-04-aquarium-game-design.md`
實作計畫：`docs/superpowers/plans/2026-12-04-aquarium-framework.md`（框架）、`2026-12-04-phase1-play.md`（第一階段玩法）、`2026-12-04-sickness-and-character.md`（生病與創角）、`2026-12-04-shop3d.md`（3D 商店），都在 `docs/superpowers/plans/`

## 怎麼玩

- 成魚會產生金幣，累積在魚身上（最多 8 小時的量）。用「摸摸收幣」點魚來收；離線也會累積，不會被扣。
- 魚會餓，「餵食」選飼料後點魚。魚缸會慢慢變髒（綠色疊層，12 小時全髒），髒了產幣減半，用「擦缸」在缸上拖動刷乾淨。
- 魚餓到 0 就會生病：不產幣、游得比較慢，但**不會死**，離線多久都不會失去魚。飽足低於 25 時頭上會冒出肚子餓的表情，畫面上方會顯示「N 條魚需要照顧」。
- 生病的魚用「治療」工具加急救藥水（20 幣）立刻恢復；不用藥的話，餵飽後 12 小時也會自己好。
- 進遊戲是 3D 商店：點地板讓館長走過去；點**櫃台**（小企鵝老闆）打開商店，可以買魚、飼料、藥水、裝飾，也可以賣魚（聯姻限定魚不能買）；點任一個**魚缸**會走過去並切到那個缸的 2D 畫面。上方的「2D 魚缸」「3D 水族館」分頁可以隨時切換。裝置不支援 3D 時會自動退回 2D。
- 第一次進遊戲要創角：取名字（最多 10 字）、選 8 位館長之一。點畫面左上的頭像可以再改。
- 「裝飾」選一件後點魚缸擺放，點已擺好的可收回。每個缸最多 12 件。
- 「拍照」會下載一張拍立得 PNG。

## 3D 商店怎麼擴充

- 房間與櫃台模型在 `public/assets/models/`（`shop_room_diorama.glb`、`shop_counter.glb`，單位公尺、Y 軸朝上），要換模型就覆蓋同名檔案；3D 程式碼只在進入 3D 分頁時才載入。
- 可互動的東西都登記在 `src/scenes/shop3d/layout.ts` 的 `HOTSPOTS`（位置、標籤、動作、館長站的位置）；新增一個動作種類就在 `HotspotAction` 加一種，並在 `src/App.vue` 的 `onShopAction` 處理。目前的魚缸是程式組的簡易方塊、人物是 2D 立牌，等 3D 模型做好再換。

## 調整數值

- 金幣、價格、產幣速度：`src/data/economy.ts`；髒污、金幣池上限、生病的恢復時間與預警門檻：`src/sim/config.ts`。
- 飼料與裝飾清單、名稱、價格：`src/data/items.ts`。

## 指令

```bash
npm install        # 安裝依賴
npm run dev        # 開發伺服器，開啟 http://localhost:5173/Fish/
npm test           # 執行測試
npm run build      # 型別檢查並建置到 dist/
npm run preview    # 預覽建置結果，開啟 http://localhost:4173/Fish/
```

## 魚圖與魚種資料

- 魚圖放在 `public/assets/fish/`，共 100 張 512×512 透明 WebP。
- 魚種清單來源是 `docs/fish-art/species_manifest_100.json`。修改清單後執行 `npm run build:species`，會重新產生 `src/data/species.json`。
- 新增或替換魚圖時，檔名要和清單裡的 `file` 欄一致。圖載入失敗時，畫面會改用程式畫的色塊魚。
- 其他美術素材放在 `public/assets/`，生圖提示詞在 `docs/art-prompts/`。`polaroid_hole.png` 是由拍立得相框推導出來的遮罩，若更換相框圖要重新產生。

## 存檔

存檔放在瀏覽器的 localStorage（鍵名 `fish-save-v1`），每 30 秒與頁面被隱藏時自動存檔。

- 存檔損毀時會備份到 `fish-save-v1.corrupt-backup`（最多 5 份，內容相同不重複），並以新存檔開始。
- 儲存失敗（瀏覽器封鎖或空間已滿）時，畫面上方會出現警告，下一次儲存成功後自動消失。
- 畫面上的「存檔」按鈕可匯出代碼（`FISH1.` 開頭）或匯入代碼，用來換手機或備份。匯入失敗不會更動目前的進度。

## 部署

推送到 `main` 後，`.github/workflows/deploy.yml` 會測試、建置並發布到 GitHub Pages。第一次使用前，需要在倉庫的 Settings → Pages 把 Source 設為「GitHub Actions」。網址會是 `https://<帳號>.github.io/Fish/`。
