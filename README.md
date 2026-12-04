# 水族館

雙人連線 3D 療癒水族館的網頁遊戲。目前完成的是**框架**：專案骨架、100 種魚的資料與圖、模擬與離線結算、存檔、場景切換、風格設定，以及一個會游動的 2D 魚缸。3D 館、雙人連線、商店等之後的階段尚未實作。

設計文件：`docs/superpowers/specs/2026-12-04-aquarium-game-design.md`
實作計畫：`docs/superpowers/plans/2026-12-04-aquarium-framework.md`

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
- 其他美術素材（背景、裝飾、圖示、人物等）的生圖提示詞在 `docs/art-prompts/`。

## 存檔

存檔放在瀏覽器的 localStorage（鍵名 `fish-save-v1`），每 30 秒與頁面被隱藏時自動存檔。

- 存檔損毀時會備份到 `fish-save-v1.corrupt-backup`（最多 5 份，內容相同不重複），並以新存檔開始。
- 儲存失敗（瀏覽器封鎖或空間已滿）時，畫面上方會出現警告，下一次儲存成功後自動消失。
- 畫面上的「存檔」按鈕可匯出代碼（`FISH1.` 開頭）或匯入代碼，用來換手機或備份。匯入失敗不會更動目前的進度。

## 部署

推送到 `main` 後，`.github/workflows/deploy.yml` 會測試、建置並發布到 GitHub Pages。第一次使用前，需要在倉庫的 Settings → Pages 把 Source 設為「GitHub Actions」。網址會是 `https://<帳號>.github.io/Fish/`。
